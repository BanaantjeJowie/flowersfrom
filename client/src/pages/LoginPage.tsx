// Login page — also handles first-run admin setup when no admin exists.

import { useEffect, useState, type FormEvent, type ReactElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../App';
import { Logo } from '../components/Logo';

export function LoginPage(): ReactElement {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [mode, setMode] = useState<'login' | 'setup'>('login');
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.status()
      .then((s) => { if (!s.hasAdmin) setMode('setup'); })
      .catch(() => { /* keep login mode */ })
      .finally(() => setChecking(false));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'setup') {
      if (password.length < 10) { setError('Password must be at least 10 characters.'); return; }
      if (password !== confirm) { setError('Passwords do not match.'); return; }
      setBusy(true);
      try {
        await api.setup(username.trim(), password, setupToken.trim());
        await refresh();
        navigate('/', { replace: true });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Setup failed.');
      } finally { setBusy(false); }
      return;
    }

    setBusy(true);
    try {
      await api.login(username.trim(), password);
      await refresh();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Invalid username or password.' : (err instanceof ApiError ? err.message : 'Login failed.'));
    } finally { setBusy(false); }
  };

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

        {checking ? (
          <p style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>…</p>
        ) : (
          <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
            <h1 style={{ fontSize: 24, textAlign: 'center' }}>
              {mode === 'setup' ? 'Create your studio account' : 'Welcome back'}
            </h1>
            <p style={{ margin: 0, textAlign: 'center', color: 'var(--ink-soft)', fontSize: 14 }}>
              {mode === 'setup'
                ? 'This creates the first (and only) administrator of this Flowersfrom instance.'
                : 'Sign in to arrange bouquets and send gifts.'}
            </p>

            <label>
              <span className="ff-label">Username</span>
              <input className="ff-input" value={username} onChange={(e) => setUsername(e.target.value)}
                autoComplete="username" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_.-]+" />
            </label>

            {mode === 'setup' && (
              <label>
                <span className="ff-label">Setup token (from server config)</span>
                <input className="ff-input" type="password" value={setupToken} onChange={(e) => setSetupToken(e.target.value)}
                  autoComplete="off" required />
              </label>
            )}

            <label>
              <span className="ff-label">Password</span>
              <input className="ff-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'setup' ? 'new-password' : 'current-password'} required minLength={mode === 'setup' ? 10 : 1} />
            </label>

            {mode === 'setup' && (
              <label>
                <span className="ff-label">Confirm password</span>
                <input className="ff-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password" required />
              </label>
            )}

            {error && (
              <p role="alert" style={{ margin: 0, fontSize: 13.5, color: '#a4453c', background: 'rgba(164,69,60,0.08)', border: '1px solid rgba(164,69,60,0.25)', borderRadius: 8, padding: '8px 12px' }}>
                {error}
              </p>
            )}

            <button className="ff-btn ff-btn-primary" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>
              {busy ? 'One moment…' : mode === 'setup' ? 'Create account' : 'Sign in'}
            </button>

            {mode === 'setup' && (
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-soft)', textAlign: 'center' }}>
                The setup token is only accepted once, while no administrator exists.
              </p>
            )}

            {mode === 'login' && (
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-soft)', textAlign: 'center' }}>
                New here? Sign-up is invite-only — open your invite link, or <Link to="/register" style={{ color: 'var(--pink-deep)' }}>enter it here</Link>.
              </p>
            )}
          </form>
        )}
      </motion.div>

      {/* decorative floating petals */}
      <div className="ff-decorations" aria-hidden="true">
        {[8, 22, 37, 51, 66, 80, 92].map((left, i) => (
          <span key={i} className="ff-decoration" style={{ left: `${left}%`, width: 14 + (i % 3) * 5, height: 14 + (i % 3) * 5, animationDuration: `${13 + i * 2.2}s`, animationDelay: `${i * 2.6}s`, ['--drift' as any]: `${(i % 2 ? 1 : -1) * 50}px`, ['--spin' as any]: `${i % 2 ? 300 : -280}deg` }}>
            <svg viewBox="0 0 20 20" width="100%" height="100%">
              <ellipse cx="10" cy="10" rx="8" ry="4.6" fill={i % 2 ? '#e8a7b0' : '#f2d98c'} opacity="0.5" transform="rotate(28 10 10)" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
