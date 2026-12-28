#!/usr/bin/env python3
"""Publish the Flowersfrom docs (docs/*.md) to BookStack.

Run on the bananafin host with BOOKSTACK_URL and BOOKSTACK_TOKEN in the env:
    set -a; source ~/travel-hub/.env; set +a
    python3 ~/flowersfrom/scripts/publish-bookstack.py
"""
import json
import os
import pathlib
import sys
import urllib.error
import urllib.request

BASE = os.environ.get("BOOKSTACK_URL", "http://localhost:6875").rstrip("/")
TOKEN = os.environ.get("BOOKSTACK_TOKEN")
if not TOKEN:
    sys.exit("BOOKSTACK_TOKEN is not set (source ~/travel-hub/.env first)")

BOOK_NAME = "Flowersfrom"
BOOK_DESC = "Documentation for the Flowersfrom interactive digital flower gift studio."

CHAPTERS = [
    ("Overview", "01-overview.md"),
    ("Architecture", "02-architecture.md"),
    ("Installation & deployment", "03-installation.md"),
    ("Operations", "04-operations.md"),
    ("Security", "05-security.md"),
    ("Development", "06-development.md"),
]

ROOT = pathlib.Path(__file__).resolve().parent.parent


def api(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method, headers={
        "Authorization": f"Token {TOKEN}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    })
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read().decode()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {path} -> {e.code} {e.read().decode()[:300]}")


def upsert_book():
    books = api("GET", "/api/books?count=100")
    book = next((b for b in books.get("data", []) if b["name"] == BOOK_NAME), None)
    if book:
        print(f"book exists: {book['id']}")
    else:
        book = api("POST", "/api/books", {"name": BOOK_NAME, "description": BOOK_DESC})
        print(f"book created: {book['id']}")
    # place the book on the "Projecten" shelf (same convention as the other projects)
    shelves = api("GET", "/api/shelves?count=100")
    shelf = next((s for s in shelves.get("data", []) if s["name"] == "Projecten"), None)
    if shelf:
        shelf_books = [b["id"] for b in api("GET", f"/api/shelves/{shelf['id']}").get("books", [])]
        if book["id"] not in shelf_books:
            shelf_books.append(book["id"])
            api("PUT", f"/api/shelves/{shelf['id']}", {
                "name": "Projecten", "description": "Documentatie per project.", "books": shelf_books,
            })
            print("book added to shelf Projecten")
    return book["id"]


def main():
    book_id = upsert_book()
    existing_chapters = api("GET", f"/api/chapters?count=100&filter[book_id]={book_id}")
    chapter_map = {c["name"]: c for c in existing_chapters.get("data", [])}
    for name, fname in CHAPTERS:
        chapter = chapter_map.get(name)
        if not chapter:
            chapter = api("POST", "/api/chapters", {"book_id": book_id, "name": name})
            print("chapter:", name)
        md = (ROOT / "docs" / fname).read_text(encoding="utf-8")
        pages = api("GET", f"/api/pages?count=100&filter[chapter_id]={chapter['id']}")
        page = next((p for p in pages.get("data", []) if p["name"] == name), None)
        if page:
            api("PUT", f"/api/pages/{page['id']}", {"name": name, "markdown": md})
            print("page updated:", name)
        else:
            api("POST", "/api/pages", {"chapter_id": chapter["id"], "name": name, "markdown": md})
            print("page created:", name)
    print("done")


if __name__ == "__main__":
    main()
