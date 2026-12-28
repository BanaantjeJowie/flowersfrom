// Dashboard: bouquet library with live illustrated previews.

import { useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../App';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { BouquetCanvas } from '../components/BouquetCanvas';
import type { BouquetSummary, Catalog, FlowerColors, VibeDef } from '../lib/types';

const DEFAULT_BG = { type: 'solid' as const, colors: ['#faf5ec'], texture: 'paper' as const };
const NEUTRAL_COLORS: FlowerColors = { primary: '#e8a7b0', secondary: '#d98d99', accent: '#f4c9cf', center: '#c9747f' };

export function DashboardPage(): ReactElement {
  const navigate = useNavigate();
  const { username, role, signOut } = useAuth();
  const [bouquets, setBouquets] = useState<BouquetSummary[] | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'' | 'published' | 'draft'>('');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const [list, cat] = await Promise.all([
        api.listBouquets({ q: q || undefined, status: status || undefined }),
        catalog ? Promise.resolve(catalog) : api.catalog(),
      ]);
      setBouquets(list);
      setCatalog(cat);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load bouquets.');
    }
  }, [q, status, catalog]);

  useEffect(() => { load(); }, [load]);

  const colorFor = useCallback((flowerKey: string, variantKey: string): FlowerColors => {
    const ft = catalog?.flowers.find((f) => f.key === flowerKey);
    const v = ft?.variants.find((x) => x.key === variantKey) ?? ft?.variants[0];
    return v?.colors ?? NEUTRAL_COLORS;
  }, [catalog]);

  const bgFor = useCallback((key: string) => catalog?.backgrounds.find((b) => b.key === key)?.config ?? DEFAULT_BG, [catalog]);
  const vibeFor = useCallback((key: string): VibeDef | undefined => catalog?.vibes.find((v) => v.key === key), [catalog]);

  const createNew = async () => {
    setBusyId(-1);
    try {
      const { id } = await api.createBouquet({
        title: 'Untitled bouquet',
        recipientName: '',
        senderName: username ?? '',
        mainMessage: '',
        secondaryMessage: '',
        signature: '',
        backgroundKey: 'cream-paper',
        vibeKey: 'romantic',
        wrapping: { style: 'cone', color: '#e9c9cd' },
        ribbon: { style: 'bow', color: '#c9747f' },
        typography: { fontFamily: 'display', fontSize: 'medium', color: '#5c4247', align: 'center', position: 'below', letterSpacing: 'normal' },
        animation: { style: 'fade', delay: 400 },
        flowers: [],
      });
      navigate(`/studio?bouquet=${id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create bouquet.');
    } finally { setBusyId(null); }
  };

  const duplicate = async (id: number) => {
    setBusyId(id);
    try { await api.duplicateBouquet(id); await load(); }
    finally { setBusyId(null); }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this bouquet? Published gift links will stop working.')) return;
    setBusyId(id);
    try { await api.deleteBouquet(id); await load(); }
    finally { setBusyId(null); }
  };

  const cards = useMemo(() => bouquets ?? [], [bouquets]);

  return (
    <div style={{ minHeight: '100vh' }}>
      <header className="ff-dash-header">
        <span className="ff-dash-logo"><Logo size={36} /></span>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <ThemeToggle />
          <Link to="/account" className="ff-btn ff-btn-ghost ff-account-link" title="Account settings, team & invites">
            <span className="ff-account-name">{username}</span>{role === 'owner' ? <span className="ff-account-role"> · owner</span> : null}
          </Link>
          <button className="ff-btn ff-btn-ghost" onClick={() => { signOut(); navigate('/login'); }}>Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 20px 80px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 34 }}>Your bouquets</h1>
            <p className="ff-font-hand" style={{ margin: '4px 0 0', fontSize: 19, color: 'var(--ink-soft)' }}>
              a little bouquet, a lot of love
            </p>
          </div>
          <button className="ff-btn ff-btn-primary" onClick={createNew} disabled={busyId === -1} style={{ fontSize: 15 }}>
            {busyId === -1 ? 'Creating…' : '+ New bouquet'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          <input
            className="ff-input"
            style={{ maxWidth: 280 }}
            placeholder="Search by title or recipient…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {(['', 'published', 'draft'] as const).map((s) => (
            <button key={s || 'all'} className={`ff-chip ${status === s ? 'ff-chip-active' : ''}`} onClick={() => setStatus(s)}>
              {s === '' ? 'All' : s === 'published' ? 'Published' : 'Drafts'}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="ff-form-error" style={{ marginBottom: 16 }}>{error}</p>}

        {bouquets === null ? (
          <p style={{ color: 'var(--ink-soft)' }}>Loading your garden…</p>
        ) : cards.length === 0 ? (
          <div className="ff-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
            <p className="ff-font-display" style={{ fontSize: 24, margin: '0 0 6px' }}>No bouquets yet</p>
            <p style={{ color: 'var(--ink-soft)', margin: 0 }}>Press “+ New bouquet” to start arranging.</p>
          </div>
        ) : (
          <div className="ff-dash-grid">
            {cards.map((b, i) => (
              <motion.article
                key={b.id}
                className="ff-card ff-dash-card"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.4), duration: 0.4 }}
              >
                <button
                  className="ff-dash-thumb"
                  onClick={() => navigate(`/studio?bouquet=${b.id}`)}
                  aria-label={`Open ${b.title} in the studio`}
                >
                  <BouquetCanvas
                    flowers={b.preview.map((p, i) => ({ ...p, id: i, kind: p.kind as 'flower' | 'leaf' | 'filler', colors: colorFor(p.flower, p.variant) }))}
                    background={bgFor(b.backgroundKey)}
                    wrapping={{ style: b.wrappingStyle, color: b.wrappingColor }}
                    ribbon={{ style: b.ribbonStyle, color: b.ribbonColor }}
                    vibe={vibeFor(b.vibeKey)}
                    style={{ position: 'absolute', inset: 0 }}
                  />
                  <span className="ff-dash-thumb-title ff-font-display">{b.title}</span>
                </button>

                <div style={{ padding: '12px 14px 14px', display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 15 }}>{b.recipientName ? `For ${b.recipientName}` : 'No recipient yet'}</strong>
                    {b.published
                      ? <span className="ff-badge ff-badge-published">♥ {b.activePublications} live link{b.activePublications === 1 ? '' : 's'}</span>
                      : <span className="ff-badge ff-badge-draft">draft</span>}
                  </div>
                  <div style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>
                    {b.flowerCount} element{b.flowerCount === 1 ? '' : 's'} · updated {new Date(b.updatedAt).toLocaleDateString()}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="ff-btn" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => navigate(`/studio?bouquet=${b.id}`)}>
                      Open studio
                    </button>
                    <button className="ff-btn" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => duplicate(b.id)} disabled={busyId === b.id}>
                      Duplicate
                    </button>
                    <button className="ff-btn ff-btn-danger" style={{ padding: '6px 12px', fontSize: 13, marginLeft: 'auto' }} onClick={() => remove(b.id)} disabled={busyId === b.id}>
                      Delete
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
