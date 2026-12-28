// Invite-only registration: /register?invite=<token>.
// The invite token is the authorisation — new accounts join as 'member'.

import { useEffect, useState, type FormEvent, type ReactElement } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../App';
import { Logo } from '../components/Logo';
import type { InviteInfo } from '../lib/types';

export function RegisterPage(): ReactElement {
  const [params] = useSearchParams();
  const token = params.get('invite') ?? '';
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api.inviteInfo(token)
      .then(setInfo)
      .catch(() => setInfo({ valid: false }))
      .finally(() => setLoading(false));
  }, [token]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 10) { setError('Password must be at least 10 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      await api.register(token, username.trim(), password);
      await refresh();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed.');
    } finally { setBusy(false); }
  };

  const invalidReason = !token
    ? 'Sign-up is invite-only. Ask the owner of this Flowersfrom for an invite link.'
    : info && !info.valid
      ? (info.status === 'accepted' ? 'This invite has already been used.' : info.status === 'expired' ? 'This invite has expired.' : 'This invite is no longer valid.')
      : null;

  return (
    <div className="ff-login-page">
      <motion.div
        className="ff-card ff-login-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div style={{ display: 'grid', placeItems: 'center', marginBottom: 18 }}>
          <Logo size={44} tagline />
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>…</p>
        ) : invalidReason ? (
          <div style={{ display: 'grid', gap: 14, textAlign: 'center' }}>
            <h1 style={{ fontSize: 24 }}>Invite needed</h1>
            <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.55 }}>{invalidReason}</p>
            <Link className="ff-btn ff-btn-primary" to="/login" style={{ justifyContent: 'center' }}>Go to sign in</Link>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
            <h1 style={{ fontSize: 24, textAlign: 'center' }}>Create your account</h1>
            <p style={{ margin: 0, textAlign: 'center', color: 'var(--ink-soft)', fontSize: 14 }}>
              You were invited{info?.note ? <> as <strong>{info.note}</strong></> : null}. Pick a username and password.
            </p>

            <label>
              <span className="ff-label">Username</span>
              <input className="ff-input" value={username} onChange={(e) => setUsername(e.target.value)}
                autoComplete="username" required minLength={3} maxLength={40} pattern="[A-Za-z0-9_.-]+" />
            </label>
            <label>
              <span className="ff-label">Password (min 10 characters)</span>
              <input className="ff-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password" required minLength={10} />
            </label>
            <label>
              <span className="ff-label">Confirm password</span>
              <input className="ff-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password" required />
            </label>

            {error && (
              <p role="alert" style={{ margin: 0, fontSize: 13.5, color: '#a4453c', background: 'rgba(164,69,60,0.08)', border: '1px solid rgba(164,69,60,0.25)', borderRadius: 8, padding: '8px 12px' }}>
                {error}
              </p>
            )}

            <button className="ff-btn ff-btn-primary" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>
              {busy ? 'Creating…' : 'Create account'}
            </button>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-soft)', textAlign: 'center' }}>
              Already have an account? <Link to="/login" style={{ color: 'var(--pink-deep)' }}>Sign in</Link>
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
}
