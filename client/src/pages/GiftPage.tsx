// Public gift page — no account needed. Fetches the immutable snapshot by token
// and plays the full gift experience.

import { useEffect, useState, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { GiftSnapshot } from '../lib/types';
import { GiftExperience } from '../components/GiftExperience';
import { BackgroundLayer } from '../components/BackgroundLayer';
import { Logo } from '../components/Logo';

const FALLBACK_BG = { type: 'solid' as const, colors: ['#faf5ec'], texture: 'paper' as const };

export function GiftPage(): ReactElement {
  const { token } = useParams<{ token: string }>();
  const [snapshot, setSnapshot] = useState<GiftSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    api.gift(token)
      .then((res) => { if (alive) setSnapshot(res.snapshot); })
      .catch((err) => {
        if (!alive) return;
        setError(
          err?.status === 404
            ? 'This gift link is no longer available. Maybe it was tucked away — ask whoever sent it for a fresh link.'
            : 'Something went wrong while opening this gift. Please try again.',
        );
      });
    return () => { alive = false; };
  }, [token]);

  if (error) {
    return (
      <div className="ff-gift-error">
        <Logo size={40} tagline />
        <div className="ff-card" style={{ padding: '28px 30px', maxWidth: 420, textAlign: 'center' }}>
          <p className="ff-font-display" style={{ fontSize: 22, margin: '0 0 8px' }}>Oh no…</p>
          <p style={{ margin: 0, color: 'var(--ink-soft)', lineHeight: 1.55 }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="ff-gift-error">
        <span className="ff-font-hand" style={{ fontSize: 22, color: 'var(--ink-soft)' }}>untying the ribbon…</span>
      </div>
    );
  }

  return (
    <div data-theme="light" style={{ position: 'relative', minHeight: '100vh' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <BackgroundLayer config={snapshot.background?.config ?? FALLBACK_BG} />
      </div>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <GiftExperience snapshot={snapshot} />
      </div>
    </div>
  );
}
