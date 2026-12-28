// Bouquet Studio — the creation workspace.
// Layout: library (left) · canvas (center) · inspector (right). Toolbar on top.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../App';
import { Logo } from '../components/Logo';
import { BackgroundLayer } from '../components/BackgroundLayer';
import { ThemeToggle } from '../components/ThemeToggle';
import { BouquetCanvas, type RenderFlower } from '../components/BouquetCanvas';
import { GiftExperience } from '../components/GiftExperience';
import { LibraryPanel, Inspector, type InspectorTab } from '../studio/Panels';
import type { BouquetDraft, Catalog, FlowerColors, FlowerType, GiftSnapshot, VibeDef } from '../lib/types';

const FALLBACK_COLORS: FlowerColors = { primary: '#e8a7b0', secondary: '#d98d99', accent: '#f4c9cf', center: '#c9747f' };

const DEFAULT_DRAFT: BouquetDraft = {
  title: 'Untitled bouquet',
  recipientName: '',
  senderName: '',
  mainMessage: '',
  secondaryMessage: '',
  signature: '',
  backgroundKey: 'pink-watercolor',
  vibeKey: 'romantic',
  wrapping: { style: 'cone', color: '#e9c9cd' },
  ribbon: { style: 'bow', color: '#c9747f' },
  typography: { fontFamily: 'display', fontSize: 'medium', color: '#5c4247', align: 'center', position: 'below', letterSpacing: 'normal' },
  animation: { style: 'fade', delay: 400, soundMood: 'musicbox' },
  giftbox: { style: 'classic', color: '#fffaf6', ribbonColor: '#c9747f' },
  flowers: [],
};

interface HistoryEntry { flowers: BouquetDraft['flowers']; }

export function StudioPage(): ReactElement {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const bouquetId = Number(params.get('bouquet'));
  const { username, signOut } = useAuth();

  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [draft, setDraft] = useState<BouquetDraft>(DEFAULT_DRAFT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false); // mobile bottom-sheet inspector
  const [tab, setTab] = useState<InspectorTab>('element');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishInfo, setPublishInfo] = useState<{ url: string; token: string } | null>(null);
  const [publications, setPublications] = useState<Awaited<ReturnType<typeof api.publications>>>([]);
  const [showPublishPanel, setShowPublishPanel] = useState(false);

  const past = useRef<HistoryEntry[]>([]);
  const future = useRef<HistoryEntry[]>([]);
  const lastPush = useRef<{ index: number; at: number } | null>(null);

  // ---- load bouquet + catalog
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cat = await api.catalog();
        if (!alive) return;
        setCatalog(cat);
        if (!Number.isInteger(bouquetId) || bouquetId <= 0) {
          // no id → create a fresh draft server-side so saving works
          const { id } = await api.createBouquet({ ...DEFAULT_DRAFT, senderName: username ?? '' });
          if (!alive) return;
          navigate(`/studio?bouquet=${id}`, { replace: true });
          return;
        }
        const b = await api.getBouquet(bouquetId);
        if (!alive) return;
        setDraft({
          title: b.title,
          recipientName: b.recipientName,
          senderName: b.senderName,
          mainMessage: b.mainMessage,
          secondaryMessage: b.secondaryMessage,
          signature: b.signature,
          backgroundKey: b.backgroundKey,
          vibeKey: b.vibeKey,
          wrapping: { style: b.wrapping.style as any, color: b.wrapping.color },
          ribbon: { style: b.ribbon.style as any, color: b.ribbon.color },
          typography: b.typography,
          animation: b.animation,
          giftbox: b.giftbox ?? {
            style: 'classic',
            color: cat.vibes.find((v) => v.key === b.vibeKey)?.config.palette.card ?? '#fffaf6',
            ribbonColor: b.ribbon.color,
          },
          flowers: b.flowers.map((f) => ({
            kind: f.kind, flower: f.flower, variant: f.variant ?? '',
            x: f.x, y: f.y, scale: f.scale, rotation: f.rotation, zIndex: f.zIndex,
            stem: Boolean(f.stem),
          })),
        });
        setPublications(b.publications);
      } catch (err) {
        if (alive) setError(err instanceof ApiError ? err.message : 'Could not load the studio.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bouquetId]);

  // ---- history helpers
  const pushHistory = useCallback((index?: number) => {
    past.current.push({ flowers: JSON.parse(JSON.stringify(draft.flowers)) });
    if (past.current.length > 60) past.current.shift();
    future.current = [];
    lastPush.current = index !== undefined ? { index, at: Date.now() } : null;
    setDirty(true);
  }, [draft.flowers]);

  // merged push for drags (same flower, within 700ms)
  const pushHistoryMerged = useCallback((index: number) => {
    const now = Date.now();
    const lp = lastPush.current;
    if (lp && lp.index === index && now - lp.at < 700) {
      lastPush.current = { index, at: now };
      setDirty(true);
      return;
    }
    pushHistory(index);
    lastPush.current = { index, at: now };
  }, [pushHistory]);

  const undo = useCallback(() => {
    const entry = past.current.pop();
    if (!entry) return;
    future.current.push({ flowers: JSON.parse(JSON.stringify(draft.flowers)) });
    setDraft((d) => ({ ...d, flowers: entry.flowers }));
    setSelected(null);
    setDirty(true);
    lastPush.current = null;
  }, [draft.flowers]);

  const redo = useCallback(() => {
    const entry = future.current.pop();
    if (!entry) return;
    past.current.push({ flowers: JSON.parse(JSON.stringify(draft.flowers)) });
    setDraft((d) => ({ ...d, flowers: entry.flowers }));
    setSelected(null);
    setDirty(true);
    lastPush.current = null;
  }, [draft.flowers]);

  const handleSelect = useCallback((id: number | null) => {
    setSelected(id);
    if (id !== null) setSheetOpen(true);
  }, []);

  // ---- mutations
  const patch = useCallback((p: Partial<BouquetDraft>) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  }, []);

  const addFlower = useCallback((ft: FlowerType) => {
    pushHistory();
    setDraft((d) => {
      const maxZ = d.flowers.reduce((m, f) => Math.max(m, f.zIndex), 0);
      const jitterX = 44 + Math.random() * 12;
      const jitterY = 30 + Math.random() * 14;
      return {
        ...d,
        flowers: [...d.flowers, {
          kind: ft.category, flower: ft.key, variant: ft.variants[0]?.key ?? '',
          x: Math.round(jitterX * 10) / 10, y: Math.round(jitterY * 10) / 10,
          scale: 1, rotation: Math.round((Math.random() - 0.5) * 16), zIndex: maxZ + 1,
          stem: false,
        }],
      };
    });
    setSelected(draft.flowers.length);
    setTab('element');
    setSheetOpen(true);
  }, [pushHistory, draft.flowers.length]);

  const patchFlower = useCallback((index: number, p: Partial<BouquetDraft['flowers'][number]>) => {
    pushHistoryMerged(index);
    setDraft((d) => ({
      ...d,
      flowers: d.flowers.map((f, i) => (i === index ? { ...f, ...p } : f)),
    }));
  }, [pushHistoryMerged]);

  // gesture-driven edits (rotate knob / right-drag, scroll-to-scale) — merged undo steps
  const rotateFlower = useCallback((index: number, rotation: number) => {
    pushHistoryMerged(index);
    setDraft((d) => ({ ...d, flowers: d.flowers.map((f, i) => (i === index ? { ...f, rotation } : f)) }));
  }, [pushHistoryMerged]);

  const scaleFlower = useCallback((index: number, scale: number) => {
    pushHistoryMerged(index);
    setDraft((d) => ({ ...d, flowers: d.flowers.map((f, i) => (i === index ? { ...f, scale } : f)) }));
  }, [pushHistoryMerged]);

  const moveFlower = useCallback((index: number, x: number, y: number) => {
    pushHistoryMerged(index);
    setDraft((d) => ({
      ...d,
      flowers: d.flowers.map((f, i) => (i === index ? { ...f, x, y } : f)),
    }));
  }, [pushHistoryMerged]);

  const removeFlower = useCallback((index: number) => {
    pushHistory();
    setDraft((d) => ({ ...d, flowers: d.flowers.filter((_, i) => i !== index) }));
    setSelected(null);
  }, [pushHistory]);

  const duplicateFlower = useCallback((index: number) => {
    pushHistory();
    setDraft((d) => {
      const src = d.flowers[index];
      if (!src) return d;
      const maxZ = d.flowers.reduce((m, f) => Math.max(m, f.zIndex), 0);
      const copy = { ...src, x: Math.min(96, src.x + 6), y: Math.min(96, src.y + 4), zIndex: maxZ + 1 };
      return { ...d, flowers: [...d.flowers, copy] };
    });
  }, [pushHistory]);

  const moveLayer = useCallback((index: number, dir: 'front' | 'back' | 'up' | 'down') => {
    const arr = draft.flowers;
    if (!arr[index]) return;
    // indices ordered from back to front; ties resolved by array order
    const order = arr.map((_, i) => i).sort((a, b) => (arr[a].zIndex - arr[b].zIndex) || (a - b));
    const pos = order.indexOf(index);
    if ((dir === 'front' || dir === 'up') && pos === order.length - 1) return;
    if ((dir === 'back' || dir === 'down') && pos === 0) return;

    pushHistory();
    setDraft((d) => {
      const a = d.flowers;
      const ord = a.map((_, i) => i).sort((x, y) => (a[x].zIndex - a[y].zIndex) || (x - y));
      const p = ord.indexOf(index);
      let next = ord;
      if (dir === 'front') {
        next = [...ord.filter((i) => i !== index), index];
      } else if (dir === 'back') {
        next = [index, ...ord.filter((i) => i !== index)];
      } else if (dir === 'up' && p < ord.length - 1) {
        next = [...ord];
        [next[p], next[p + 1]] = [next[p + 1], next[p]];
      } else if (dir === 'down' && p > 0) {
        next = [...ord];
        [next[p], next[p - 1]] = [next[p - 1], next[p]];
      }
      // write ranks back into the ORIGINAL array order so selection indices stay stable
      const rank = new Array<number>(a.length);
      next.forEach((idx, r) => { rank[idx] = r; });
      return { ...d, flowers: a.map((f, i) => ({ ...f, zIndex: rank[i] })) };
    });
  }, [draft.flowers, pushHistory]);

  // ---- save / publish
  const save = useCallback(async (): Promise<boolean> => {
    if (!Number.isInteger(bouquetId) || bouquetId <= 0) return false;
    setSaving(true);
    try {
      await api.updateBouquet(bouquetId, draft);
      setDirty(false);
      setError(null);
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Save failed.');
      return false;
    } finally { setSaving(false); }
  }, [bouquetId, draft]);

  const publish = async () => {
    if (!(await save())) return;
    try {
      const res = await api.publish(bouquetId);
      setPublishInfo(res);
      setPublications(await api.publications(bouquetId));
      setShowPublishPanel(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Publish failed.');
    }
  };

  const revoke = async (token: string) => {
    try {
      await api.revoke(token);
      setPublications(await api.publications(bouquetId));
      if (publishInfo?.token === token) setPublishInfo(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Revoke failed.');
    }
  };

  // ---- presets
  const applyPreset = async (presetId: number) => {
    const presets = await api.presets();
    const p = presets.find((x) => x.id === presetId);
    if (!p) return;
    pushHistory();
    const cfg = p.config as any;
    setDraft((d) => ({
      ...d,
      backgroundKey: cfg.background ?? d.backgroundKey,
      vibeKey: cfg.vibe ?? d.vibeKey,
      wrapping: cfg.wrapping ?? d.wrapping,
      ribbon: cfg.ribbon ?? d.ribbon,
      typography: cfg.typography ?? d.typography,
      animation: cfg.animation ?? d.animation,
      giftbox: cfg.giftbox ?? d.giftbox,
      flowers: Array.isArray(cfg.flowers) ? cfg.flowers.map((f: any) => ({
        kind: f.kind, flower: f.flower, variant: f.variant ?? '',
        x: f.x, y: f.y, scale: f.scale ?? 1, rotation: f.rotation ?? 0, zIndex: f.zIndex ?? 0,
        stem: Boolean(f.stem),
      })) : d.flowers,
    }));
    setSelected(null);
  };

  const saveAsPreset = async (name: string, description: string) => {
    if (!(await save())) return;
    try {
      await api.saveAsPreset(bouquetId, name, description || undefined);
      const cat = await api.catalog();
      setCatalog(cat);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save preset.');
    }
  };

  const deletePreset = async (id: number) => {
    try {
      await api.deletePreset(id);
      const cat = await api.catalog();
      setCatalog(cat);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete preset.');
    }
  };

  // ---- keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault(); redo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault(); save();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected !== null) {
        e.preventDefault(); removeFlower(selected);
      } else if (selected !== null && (e.key === '[' || e.key === ']')) {
        e.preventDefault();
        const cur = draft.flowers[selected]?.rotation ?? 0;
        const delta = (e.key === ']' ? 5 : -5) * (e.shiftKey ? 3 : 1);
        rotateFlower(selected, Math.round((((cur + delta + 180) % 360) + 360) % 360 - 180));
      } else if (selected !== null && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_')) {
        e.preventDefault();
        const cur = draft.flowers[selected]?.scale ?? 1;
        const next = Math.min(2.5, Math.max(0.3, Math.round((cur + (e.key === '+' || e.key === '=' ? 0.05 : -0.05)) * 100) / 100));
        scaleFlower(selected, next);
      } else if (e.key === 'Escape') {
        setSelected(null);
        setPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, save, selected, removeFlower, draft.flowers, rotateFlower, scaleFlower]);

  // ---- resolved render flowers
  const colorFor = useCallback((flowerKey: string, variantKey: string): FlowerColors => {
    const ft = catalog?.flowers.find((f) => f.key === flowerKey);
    const v = ft?.variants.find((x) => x.key === variantKey) ?? ft?.variants[0];
    return v?.colors ?? FALLBACK_COLORS;
  }, [catalog]);

  const renderFlowers: RenderFlower[] = useMemo(
    () => draft.flowers.map((f, i) => ({ ...f, id: i, colors: colorFor(f.flower, f.variant) })),
    [draft.flowers, colorFor],
  );

  const bgConfig = catalog?.backgrounds.find((b) => b.key === draft.backgroundKey)?.config
    ?? { type: 'solid' as const, colors: ['#faf5ec'], texture: 'paper' as const };
  const vibe: VibeDef | undefined = catalog?.vibes.find((v) => v.key === draft.vibeKey);

  // preview snapshot built from current draft
  const previewSnapshot: GiftSnapshot | null = useMemo(() => {
    if (!catalog) return null;
    return {
      version: 1,
      title: draft.title,
      recipientName: draft.recipientName,
      senderName: draft.senderName,
      mainMessage: draft.mainMessage,
      secondaryMessage: draft.secondaryMessage,
      signature: draft.signature,
      background: { key: draft.backgroundKey, name: draft.backgroundKey, config: bgConfig },
      vibe: vibe ? { key: vibe.key, name: vibe.name, config: vibe.config } : { key: draft.vibeKey, name: draft.vibeKey, config: {} as any },
      wrapping: draft.wrapping,
      ribbon: draft.ribbon,
      typography: draft.typography,
      animation: draft.animation,
      giftbox: draft.giftbox,
      flowers: draft.flowers.map((f) => ({ ...f, colors: colorFor(f.flower, f.variant) })),
    };
  }, [catalog, draft, bgConfig, vibe, colorFor]);

  if (loading || !catalog) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <span className="ff-font-hand" style={{ fontSize: 22, color: 'var(--ink-soft)' }}>sharpening the scissors…</span>
      </div>
    );
  }

  return (
    <div className={`ff-studio ${sheetOpen ? 'ff-editing' : ''}`}>
      {/* toolbar */}
      <header className="ff-studio-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <button className="ff-btn ff-btn-ghost" onClick={() => navigate('/')} aria-label="Back to dashboard" style={{ padding: '6px 10px' }}>←</button>
          <span className="ff-tb-logo"><Logo size={30} compact /></span>
          <input
            className="ff-studio-title"
            value={draft.title}
            maxLength={120}
            onChange={(e) => patch({ title: e.target.value })}
            aria-label="Bouquet title"
            placeholder="Untitled bouquet"
          />
          {dirty && <span title="Unsaved changes" style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--peach)', flexShrink: 0 }} />}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="ff-btn ff-btn-ghost" onClick={undo} disabled={past.current.length === 0} title="Undo (Ctrl+Z)" style={{ padding: '6px 10px' }}>↺</button>
          <button className="ff-btn ff-btn-ghost" onClick={redo} disabled={future.current.length === 0} title="Redo (Ctrl+Shift+Z)" style={{ padding: '6px 10px' }}>↻</button>
          <ThemeToggle />
          <button className="ff-btn" onClick={() => setPreviewOpen(true)} title="Preview the gift experience">▷ Preview</button>
          <button className="ff-btn" onClick={save} disabled={saving || !dirty} title="Save (Ctrl+S)">
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="ff-btn ff-btn-primary" onClick={publish} title="Publish and get a shareable link">
            Publish
          </button>
          <button className="ff-btn ff-btn-ghost" onClick={() => setShowPublishPanel((v) => !v)} title="Gift links">
            Links{publications.filter((p) => !p.revoked).length > 0 ? ` (${publications.filter((p) => !p.revoked).length})` : ''}
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="ff-studio-error">
          {error} <button className="ff-btn ff-btn-ghost" style={{ padding: '2px 8px' }} onClick={() => setError(null)}>dismiss</button>
        </div>
      )}

      <div className="ff-studio-main">
        <LibraryPanel catalog={catalog} onAdd={addFlower} />

        <div className="ff-studio-canvas-area">
          <div className="ff-studio-canvas-frame">
            <BouquetCanvas
              flowers={renderFlowers}
              background={bgConfig}
              wrapping={draft.wrapping}
              ribbon={draft.ribbon}
              vibe={vibe}
              interactive
              selectedId={selected}
              onSelect={handleSelect}
              onMove={moveFlower}
              onRotate={rotateFlower}
              onScale={scaleFlower}
              style={{ position: 'absolute', inset: 0 }}
            />
          </div>
          <p className="ff-studio-canvas-hint">
            {draft.flowers.length === 0
              ? 'add flowers from the library — then drag them around'
              : `${draft.flowers.length} element${draft.flowers.length === 1 ? '' : 's'} · drag to move · right-drag to rotate · scroll to resize`}
          </p>
        </div>

        <Inspector
          draft={draft}
          catalog={catalog}
          selected={selected}
          tab={tab}
          setTab={setTab}
          patch={patch}
          patchFlower={patchFlower}
          removeFlower={removeFlower}
          duplicateFlower={duplicateFlower}
          moveLayer={moveLayer}
          applyPreset={applyPreset}
          saveAsPreset={saveAsPreset}
          deletePreset={deletePreset}
          canSavePreset={Number.isInteger(bouquetId) && bouquetId > 0}
          sheetOpen={sheetOpen}
          onToggleSheet={() => setSheetOpen((v) => !v)}
        />
      </div>

      {/* publish panel */}
      <AnimatePresence>
        {showPublishPanel && (
          <motion.div
            className="ff-studio-modal-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowPublishPanel(false)}
          >
            <motion.div
              className="ff-card ff-studio-modal"
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 style={{ fontSize: 22, marginBottom: 4 }}>Gift links</h2>
              <p style={{ margin: '0 0 14px', color: 'var(--ink-soft)', fontSize: 13.5 }}>
                Each publish creates a new unguessable link. Recipients don't need an account.
              </p>

              {publishInfo && (
                <div className="ff-publish-new">
                  <span className="ff-label">Freshly published</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="ff-input" readOnly value={publishInfo.url} onFocus={(e) => e.target.select()} />
                    <button className="ff-btn ff-btn-primary" onClick={() => navigator.clipboard?.writeText(publishInfo.url).catch(() => {})}>
                      Copy
                    </button>
                    <a className="ff-btn" href={publishInfo.url} target="_blank" rel="noreferrer">Open</a>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gap: 8, maxHeight: '40vh', overflowY: 'auto' }}>
                {publications.length === 0 && <p style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>No links yet — press Publish.</p>}
                {publications.map((p) => (
                  <div key={p.token} className="ff-publication-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.url}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                        published {new Date(p.publishedAt).toLocaleString()}
                        {p.revoked && ' · revoked'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                      {!p.revoked && (
                        <>
                          <a className="ff-btn" style={{ padding: '4px 10px', fontSize: 12 }} href={p.url} target="_blank" rel="noreferrer">Open</a>
                          <button className="ff-btn" style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => navigator.clipboard?.writeText(p.url).catch(() => {})}>Copy</button>
                          <button className="ff-btn ff-btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => revoke(p.token)}>Revoke</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
                <button className="ff-btn" onClick={() => setShowPublishPanel(false)}>Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* preview modal */}
      <AnimatePresence>
        {previewOpen && previewSnapshot && (
          <motion.div
            className="ff-preview-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <div data-theme="light" style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
              <BackgroundLayer config={previewSnapshot.background.config} />
            </div>
            <div data-theme="light" style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
              <GiftExperience snapshot={previewSnapshot} previewMode onExit={() => setPreviewOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
