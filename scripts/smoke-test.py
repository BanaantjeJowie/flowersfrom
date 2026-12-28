#!/usr/bin/env python3
"""Flowersfrom deployment smoke test — runs on the bananafin host."""
import json, os, pathlib, secrets, sys, urllib.request, urllib.error, http.cookiejar

BASE = "http://127.0.0.1:3300"
ROOT = pathlib.Path.home() / "flowersfrom"

def read_env():
    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip()
    return env

cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

def call(method, path, body=None, expect=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method, headers={"Content-Type": "application/json"})
    try:
        with opener.open(req, timeout=15) as r:
            status, raw = r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        status, raw = e.code, e.read().decode()
    if expect is not None and status not in expect:
        print(f"FAIL {method} {path} -> {status}: {raw[:300]}")
        sys.exit(1)
    try:
        return status, json.loads(raw)
    except Exception:
        return status, raw

env = read_env()
ok = []

# 1. health
s, j = call("GET", "/api/health", expect=[200])
ok.append(f"health: {j}")

# 2. auth status
s, j = call("GET", "/api/auth/status", expect=[200])
ok.append(f"auth status: {j}")

creds_file = ROOT / "ADMIN_LOGIN.txt"
if not creds_file.exists():
    pw = secrets.token_urlsafe(18)
    s, j = call("POST", "/api/auth/setup", {"username": "admin", "password": pw, "setupToken": env["ADMIN_SETUP_TOKEN"]}, expect=[201])
    creds_file.write_text(f"Flowersfrom admin login\nusername: admin\npassword: {pw}\n\nSign in at http://192.168.0.115:3300/login\n")
    os.chmod(creds_file, 0o600)
    ok.append("admin created; credentials saved to ~/flowersfrom/ADMIN_LOGIN.txt (600)")
else:
    ok.append("admin already exists")

# 3. login (use the stored password)
lines = creds_file.read_text().splitlines()
user = [l for l in lines if l.startswith("username:")][0].split(":", 1)[1].strip()
pw = [l for l in lines if l.startswith("password:")][0].split(":", 1)[1].strip()
s, j = call("POST", "/api/auth/login", {"username": user, "password": pw}, expect=[200])
ok.append("login ok")

s, j = call("GET", "/api/auth/me", expect=[200])
assert j.get("authenticated") is True
ok.append(f"me: {j.get('username')}")

# 4. catalog
s, cat = call("GET", "/api/catalog", expect=[200])
ok.append(f"catalog: {len(cat['flowers'])} flowers, {len(cat['backgrounds'])} backgrounds, {len(cat['vibes'])} vibes, {len(cat['presets'])} presets")
assert len(cat["flowers"]) >= 18 and len(cat["backgrounds"]) >= 8 and len(cat["vibes"]) >= 8 and len(cat["presets"]) >= 5

# 4b. catalog consistency: every flower in presets exists
flower_keys = {f["key"] for f in cat["flowers"]}
for p in cat["presets"]:
    for f in p["config"]["flowers"]:
        assert f["flower"] in flower_keys, f"preset {p['name']} uses unknown flower {f['flower']}"

# 5. create a demo bouquet from the Romantic preset (only once)
preset = [p for p in cat["presets"] if p["name"] == "Romantic"][0]["config"]
payload = {
    "title": "For Sarah",
    "recipientName": "Sarah",
    "senderName": "Ruben",
    "mainMessage": "A little bouquet, a lot of love.",
    "secondaryMessage": "Thank you for making every ordinary day feel like spring.",
    "signature": "with love, Ruben",
    "backgroundKey": preset["background"],
    "vibeKey": preset["vibe"],
    "wrapping": preset["wrapping"],
    "ribbon": preset["ribbon"],
    "typography": preset["typography"],
    "animation": preset["animation"],
    "flowers": preset["flowers"],
}
s, existing = call("GET", "/api/bouquets", expect=[200])
demo = [b for b in existing if b["title"] == "For Sarah"]
if demo:
    bid = demo[0]["id"]
    ok.append(f"demo bouquet exists (id {bid})")
else:
    s, j = call("POST", "/api/bouquets", payload, expect=[201])
    bid = j["id"]
    ok.append(f"demo bouquet created (id {bid}, {len(preset['flowers'])} flowers)")

s, b = call("GET", f"/api/bouquets/{bid}", expect=[200])
if not demo:
    assert len(b["flowers"]) == len(preset["flowers"])
ok.append(f"bouquet detail: {len(b['flowers'])} flowers, {len(b['publications'])} publications")

# 6. validation must reject bad input
s, j = call("POST", "/api/bouquets", {**payload, "ribbon": {"style": "bow", "color": "javascript:alert(1)"}}, expect=[400])
ok.append("validation rejects bad payload (400)")

# 7. publish
s, pub = call("POST", f"/api/bouquets/{bid}/publish", expect=[201])
token = pub["token"]
assert pub["url"].endswith("/gift/" + token)
ok.append(f"published: {pub['url']}")

# 8. public gift fetch (no cookies: use a fresh opener)
def anon_get(path):
    try:
        with urllib.request.urlopen(BASE + path, timeout=15) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

s, raw = anon_get(f"/api/gift/{token}")
assert s == 200, (s, raw[:200])
snap = json.loads(raw)["snapshot"]
assert snap["title"] == "For Sarah" and len(snap["flowers"]) == len(b["flowers"])
assert snap["flowers"][0]["colors"]["primary"].startswith("#")
ok.append(f"public snapshot ok: {len(snap['flowers'])} flowers with resolved colors, no auth needed")

s, raw = anon_get("/api/gift/does-not-exist-token-aaaaaaaaaaaaaaaaaaaa")
assert s == 404, s
ok.append("unknown gift token -> 404")

# 9. SPA routes served by nginx
for path in ["/", "/login", "/gift/" + token, "/studio"]:
    s, raw = anon_get(path)
    assert s == 200 and "<div id=\"root\">" in raw, (path, s)
ok.append("SPA routes served (/, /login, /gift/:token, /studio)")

s, raw = anon_get("/favicon.svg")
assert s == 200 and "<svg" in raw
ok.append("favicon served")

# 10. unauthorized access must fail
s, j = call("GET", "/api/bouquets", expect=[401]) if False else (None, None)
req = urllib.request.Request(BASE + "/api/bouquets")
try:
    urllib.request.urlopen(req, timeout=15)
    print("FAIL: unauthenticated /api/bouquets allowed")
    sys.exit(1)
except urllib.error.HTTPError as e:
    assert e.code == 401
ok.append("unauthenticated /api/bouquets -> 401")

# 11. tidy up: revoke the test link created by this run (keeps gift-link lists clean)
s, _ = call("POST", f"/api/publications/{token}/revoke", expect=[200])
s, raw = anon_get(f"/api/gift/{token}")
assert s == 404, f"revoked token must return 404, got {s}"
ok.append("test publication revoked and now returns 404")

print("\n".join("  ✓ " + x for x in ok))
print(f"\nBOUQUET_ID={bid} (demo bouquet, untouched)")
