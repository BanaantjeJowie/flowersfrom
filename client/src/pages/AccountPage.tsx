// Account settings: own username & password for every user; team + invite
// management for the owner (invite-only multi-user).

import { useCallback, useEffect, useState, type FormEvent, type ReactElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../App';
import { Logo } from '../components/Logo';
import type { Invite, UserSummary } from '../lib/types';

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }): ReactElement {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="ff-btn"
      style={{ padding: '5px 12px', fontSize: 13 }}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch { /* clipboard unavailable */ }
      }}
    >
      {copied ? '✓ Copied' : label}
    </button>
  );
}

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  pending: { bg: 'rgba(242, 217, 140, 0.35)', fg: '#7a5a1e' },
  accepted: { bg: 'rgba(168, 187, 162, 0.3)', fg: '#4f6449' },
  revoked: { bg: 'rgba(74, 59, 62, 0.08)', fg: 'var(--ink-soft)' },
  expired: { bg: 'rgba(74, 59, 62, 0.08)', fg: 'var(--ink-soft)' },
};

export function AccountPage(): ReactElement {
  const navigate = useNavigate();
  const { username, role, refresh, signOut } = useAuth();
  const isOwner = role === 'owner';

  // ---- username form
  const [newUsername, setNewUsername] = useState(username ?? '');
  const [curPwU, setCurPwU] = useState('');
  const [uBusy, setUBusy] = useState(false);
  const [uMsg, setUMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // ---- password form
  const [curPwP, setCurPwP] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pBusy, setPBusy] = useState(false);
  const [pMsg, setPMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // ---- owner: team & invites
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [days, setDays] = useState(7);
  const [invBusy, setInvBusy] = useState(false);
  const [freshInvite, setFreshInvite] = useState<Invite | null>(null);

  const loadTeam = useCallback(async () => {
    if (!isOwner) return;
    try {
      const [u, i] = await Promise.all([api.users(), api.invites()]);
      setUsers(u);
      setInvites(i);
      setTeamError(null);
    } catch (err) {
      setTeamError(err instanceof ApiError ? err.message : 'Could not load the team.');
    }
  }, [isOwner]);

  useEffect(() => { loadTeam(); }, [loadTeam]);
  useEffect(() => { setNewUsername(username ?? ''); }, [username]);

  const submitUsername = async (e: FormEvent) => {
    e.preventDefault();
    setUMsg(null);
    if (newUsername.trim() === username) { setUMsg({ ok: false, text: 'That is already your username.' }); return; }
    setUBusy(true);
    try {
      await api.updateAccount({ currentPassword: curPwU, username: newUsername.trim() });
      await refresh();
      setCurPwU('');
      setUMsg({ ok: true, text: 'Username updated.' });
    } catch (err) {
      setUMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not update the username.' });
    } finally { setUBusy(false); }
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    setPMsg(null);
    if (newPw.length < 10) { setPMsg({ ok: false, text: 'New password must be at least 10 characters.' }); return; }
    if (newPw !== confirmPw) { setPMsg({ ok: false, text: 'New passwords do not match.' }); return; }
    setPBusy(true);
    try {
      await api.updateAccount({ currentPassword: curPwP, newPassword: newPw });
      setCurPwP(''); setNewPw(''); setConfirmPw('');
      setPMsg({ ok: true, text: 'Password changed.' });
    } catch (err) {
      setPMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not change the password.' });
    } finally { setPBusy(false); }
  };

  const createInvite = async (e: FormEvent) => {
    e.preventDefault();
    setInvBusy(true);
    setTeamError(null);
    try {
      const inv = await api.createInvite(note.trim(), days);
      setFreshInvite(inv);
      setNote('');
      await loadTeam();
    } catch (err) {
      setTeamError(err instanceof ApiError ? err.message : 'Could not create the invite.');
    } finally { setInvBusy(false); }
  };

  const revoke = async (id: number) => {
    try { await api.revokeInvite(id); if (freshInvite?.id === id) setFreshInvite(null); await loadTeam(); }
    catch (err) { setTeamError(err instanceof ApiError ? err.message : 'Could not revoke the invite.'); }
  };

  const removeUser = async (u: UserSummary) => {
    if (!window.confirm(`Remove ${u.username}? They will be signed out and lose access.`)) return;
    try { await api.deleteUser(u.id); await loadTeam(); }
    catch (err) { setTeamError(err instanceof ApiError ? err.message : 'Could not remove the user.'); }
  };

  const msgStyle = (ok: boolean): React.CSSProperties => ({
    margin: 0, fontSize: 13, borderRadius: 8, padding: '8px 12px',
    color: ok ? '#4f6449' : '#a4453c',
    background: ok ? 'rgba(168,187,162,0.2)' : 'rgba(164,69,60,0.08)',
    border: `1px solid ${ok ? 'rgba(125,148,122,0.4)' : 'rgba(164,69,60,0.25)'}`,
  });

  return (
    <div style={{ minHeight: '100vh' }}>
      <header className="ff-dash-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="ff-btn ff-btn-ghost" onClick={() => navigate('/')} aria-label="Back to bouquets" style={{ padding: '6px 10px' }}>←</button>
          <Logo size={34} />
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="ff-btn ff-btn-ghost" onClick={() => { signOut(); navigate('/login'); }}>Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth: 780, margin: '0 auto', padding: '26px 18px 80px', display: 'grid', gap: 22 }}>
        <div>
          <h1 style={{ fontSize: 32 }}>Account</h1>
          <p className="ff-font-hand" style={{ margin: '4px 0 0', fontSize: 18, color: 'var(--ink-soft)' }}>
            signed in as {username} · {isOwner ? 'owner' : 'member'}
          </p>
        </div>

        {/* ---- profile ---- */}
        <section className="ff-card" style={{ padding: '22px 24px', display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: 22 }}>Your login</h2>

          <form onSubmit={submitUsername} style={{ display: 'grid', gap: 10 }}>
            <span className="ff-label">Username</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input className="ff-input" style={{ flex: '1 1 200px' }} value={newUsername} onChange={(e) => setNewUsername(e.target.value)}
                minLength={3} maxLength={40} pattern="[A-Za-z0-9_.-]+" autoComplete="username" required aria-label="New username" />
              <input className="ff-input" style={{ flex: '1 1 180px' }} type="password" value={curPwU} onChange={(e) => setCurPwU(e.target.value)}
                placeholder="Current password" autoComplete="current-password" required aria-label="Current password" />
              <button className="ff-btn ff-btn-primary" type="submit" disabled={uBusy}>{uBusy ? 'Saving…' : 'Change username'}</button>
            </div>
            {uMsg && <p role={uMsg.ok ? 'status' : 'alert'} style={msgStyle(uMsg.ok)}>{uMsg.text}</p>}
          </form>

          <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '2px 0' }} />

          <form onSubmit={submitPassword} style={{ display: 'grid', gap: 10 }}>
            <span className="ff-label">Password</span>
            <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
              <input className="ff-input" type="password" value={curPwP} onChange={(e) => setCurPwP(e.target.value)}
                placeholder="Current password" autoComplete="current-password" required aria-label="Current password" />
              <input className="ff-input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)}
                placeholder="New password (min 10)" autoComplete="new-password" required minLength={10} aria-label="New password" />
              <input className="ff-input" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Repeat new password" autoComplete="new-password" required aria-label="Repeat new password" />
            </div>
            <div>
              <button className="ff-btn ff-btn-primary" type="submit" disabled={pBusy}>{pBusy ? 'Saving…' : 'Change password'}</button>
            </div>
            {pMsg && <p role={pMsg.ok ? 'status' : 'alert'} style={msgStyle(pMsg.ok)}>{pMsg.text}</p>}
          </form>
        </section>

        {/* ---- owner: team & invites ---- */}
        {isOwner && (
          <>
            <section className="ff-card" style={{ padding: '22px 24px', display: 'grid', gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 22 }}>Team</h2>
                <p style={{ margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: 13.5 }}>
                  Everyone here has their own login and shares the same bouquet studio. New people can only join through an invite link.
                </p>
              </div>
              {teamError && <p role="alert" style={msgStyle(false)}>{teamError}</p>}
              <div style={{ display: 'grid', gap: 8 }}>
                {users.map((u) => (
                  <div key={u.id} className="ff-publication-row">
                    <div>
                      <strong style={{ fontSize: 14.5 }}>{u.username}</strong>
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                        joined {new Date(u.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`ff-badge ${u.role === 'owner' ? 'ff-badge-published' : 'ff-badge-draft'}`}>{u.role}</span>
                    {u.role !== 'owner' && (
                      <button className="ff-btn ff-btn-danger" style={{ padding: '4px 12px', fontSize: 12.5, marginLeft: 'auto' }}
                        onClick={() => removeUser(u)}>Remove</button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="ff-card" style={{ padding: '22px 24px', display: 'grid', gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 22 }}>Invite someone</h2>
                <p style={{ margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: 13.5 }}>
                  Creates a single-use link. They pick their own username and password when they open it.
                </p>
              </div>

              <form onSubmit={createInvite} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input className="ff-input" style={{ flex: '1 1 200px' }} placeholder="Who is it for? (optional, e.g. a name or email)"
                  value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} aria-label="Invite note" />
                <select className="ff-select" style={{ width: 'auto' }} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Invite validity">
                  <option value={1}>valid 1 day</option>
                  <option value={7}>valid 7 days</option>
                  <option value={30}>valid 30 days</option>
                </select>
                <button className="ff-btn ff-btn-primary" type="submit" disabled={invBusy}>{invBusy ? 'Creating…' : 'Create invite link'}</button>
              </form>

              {freshInvite && (
                <div className="ff-publish-new" style={{ marginBottom: 0 }}>
                  <span className="ff-label">Fresh invite link</span>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input className="ff-input" style={{ flex: '1 1 240px' }} readOnly value={freshInvite.url} onFocus={(e) => e.target.select()} aria-label="Invite link" />
                    <CopyButton text={freshInvite.url} label="Copy link" />
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gap: 8 }}>
                {invites.length === 0 && <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 13.5 }}>No invites yet.</p>}
                {invites.map((inv) => {
                  const st = STATUS_STYLE[inv.status] ?? STATUS_STYLE.revoked;
                  const expiredNote = inv.status === 'expired' ? ' · expired' : ` · expires ${new Date(inv.expiresAt).toLocaleDateString()}`;
                  return (
                    <div key={inv.id} className="ff-publication-row">
                      <div>
                        <div style={{ fontSize: 13.5 }}>
                          {inv.note ? <strong>{inv.note}</strong> : <span style={{ color: 'var(--ink-soft)' }}>no note</span>}
                          {inv.status === 'accepted' && inv.acceptedBy ? <> · joined as <strong>{inv.acceptedBy}</strong></> : null}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                          created {new Date(inv.createdAt).toLocaleDateString()}{inv.status === 'pending' ? expiredNote : inv.status === 'accepted' && inv.acceptedAt ? ` · accepted ${new Date(inv.acceptedAt).toLocaleDateString()}` : inv.status === 'expired' ? ' · expired' : ''}
                        </div>
                      </div>
                      <span className="ff-badge" style={{ background: st.bg, color: st.fg }}>{inv.status}</span>
                      {inv.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                          <CopyButton text={inv.url} />
                          <button className="ff-btn ff-btn-danger" style={{ padding: '5px 10px', fontSize: 12.5 }} onClick={() => revoke(inv.id)}>Revoke</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {!isOwner && (
          <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 13.5 }}>
            Need to add someone? Only the owner can send invites. <Link to="/" style={{ color: 'var(--pink-deep)' }}>Back to bouquets</Link>
          </p>
        )}
      </main>
    </div>
  );
}
