// Studio side panels: flower library (left) and inspector (right).

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { motion } from 'framer-motion';
import type { Catalog, FlowerType, BouquetDraft } from '../lib/types';
import { FlowerSprite } from '../flowers';
import { SOUND_MOODS, previewMood, stopPreview, isPreviewing } from '../lib/sound';
import { GiftBox, GIFTBOX_STYLES } from '../components/GiftBox';

// ---------------------------------------------------------------- library

const CATEGORIES: Array<{ key: 'flower' | 'leaf' | 'filler'; label: string }> = [
  { key: 'flower', label: 'Flowers' },
  { key: 'leaf', label: 'Leaves' },
  { key: 'filler', label: 'Fillers' },
];

export function LibraryPanel({
  catalog, onAdd,
}: {
  catalog: Catalog;
  onAdd: (flower: FlowerType) => void;
}): ReactElement {
  const [cat, setCat] = useState<'flower' | 'leaf' | 'filler'>('flower');
  const items = catalog.flowers.filter((f) => f.category === cat);

  return (
    <aside className="ff-studio-panel ff-studio-library" aria-label="Flower library">
      <div className="ff-studio-panel-title">
        <h2>Library</h2>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              className={`ff-chip ${cat === c.key ? 'ff-chip-active' : ''}`}
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => setCat(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ff-library-grid">
        {items.map((f) => (
          <motion.button
            key={f.key}
            className="ff-library-item"
            whileHover={{ y: -3, scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onAdd(f)}
            title={`Add ${f.name}`}
            aria-label={`Add ${f.name}`}
          >
            <span className="ff-library-sprite">
              <FlowerSprite type={f.key} colors={f.variants[0].colors} />
            </span>
            <span className="ff-library-name">{f.name}</span>
            <span className="ff-library-dots" aria-hidden="true">
              {f.variants.slice(0, 4).map((v) => (
                <i key={v.key} style={{ background: v.colors.primary }} />
              ))}
            </span>
          </motion.button>
        ))}
      </div>
      <p className="ff-library-hint">click to add · drag on canvas to place · arrow keys nudge</p>
    </aside>
  );
}

// ---------------------------------------------------------------- inspector

export type InspectorTab = 'element' | 'scene' | 'text' | 'presets';

const TABS: Array<{ key: InspectorTab; label: string }> = [
  { key: 'element', label: 'Element' },
  { key: 'scene', label: 'Scene' },
  { key: 'text', label: 'Text' },
  { key: 'presets', label: 'Presets' },
];

const WRAP_COLORS = ['#e9c9cd', '#f3e3d3', '#dce7d6', '#e6dff0', '#f6e7bf', '#fffdf8', '#d8c3b0', '#c9d8e0'];
const RIBBON_COLORS = ['#c9747f', '#b9a3d1', '#a8bba2', '#e0a83e', '#dd8f7d', '#8f72ae', '#7d947a', '#fffdf8'];
const TEXT_COLORS = ['#5c4247', '#4a3b3e', '#c9747f', '#7a5230', '#4f4666', '#4a5a44', '#9d87b9', '#3f3a35'];

export interface InspectorProps {
  draft: BouquetDraft;
  catalog: Catalog;
  selected: number | null; // index into draft.flowers
  tab: InspectorTab;
  setTab: (t: InspectorTab) => void;
  patch: (p: Partial<BouquetDraft>) => void;
  patchFlower: (index: number, p: Partial<BouquetDraft['flowers'][number]>) => void;
  removeFlower: (index: number) => void;
  duplicateFlower: (index: number) => void;
  moveLayer: (index: number, dir: 'front' | 'back' | 'up' | 'down') => void;
  applyPreset: (presetId: number) => void;
  saveAsPreset: (name: string, description: string) => void;
  deletePreset: (id: number) => void;
  canSavePreset: boolean;
  /** mobile bottom-sheet state (ignored on desktop) */
  sheetOpen: boolean;
  onToggleSheet: () => void;
}

export function Inspector(props: InspectorProps): ReactElement {
  const { draft, catalog, selected, tab, setTab, sheetOpen, onToggleSheet } = props;
  const flower = selected !== null ? draft.flowers[selected] : null;
  const flowerType = flower ? catalog.flowers.find((f) => f.key === flower.flower) : null;

  return (
    <aside className={`ff-studio-panel ff-studio-inspector ${sheetOpen ? '' : 'ff-sheet-closed'}`} aria-label="Inspector">
      <button
        type="button"
        className="ff-sheet-handle"
        onClick={onToggleSheet}
        aria-expanded={sheetOpen}
        aria-label={sheetOpen ? 'Collapse editor panel' : 'Expand editor panel'}
      >
        <span className="ff-sheet-pill" />
      </button>
      <div role="tablist" className="ff-inspector-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={`ff-chip ${tab === t.key ? 'ff-chip-active' : ''}`}
            style={{ padding: '5px 12px', fontSize: 12.5 }}
            onClick={() => { setTab(t.key); if (!sheetOpen) onToggleSheet(); }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ff-inspector-body">
        {tab === 'element' && <ElementTab {...props} flower={flower} flowerType={flowerType} />}
        {tab === 'scene' && <SceneTab {...props} />}
        {tab === 'text' && <TextTab {...props} />}
        {tab === 'presets' && <PresetsTab {...props} />}
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------- element tab

function ElementTab({ draft, catalog, selected, patchFlower, removeFlower, duplicateFlower, moveLayer, flowerType }: InspectorProps & {
  flower: BouquetDraft['flowers'][number] | null;
  flowerType: FlowerType | null | undefined;
}): ReactElement {
  if (selected === null || !draft.flowers[selected]) {
    return (
      <div className="ff-inspector-empty">
        <p className="ff-font-display" style={{ fontSize: 20, margin: '0 0 6px' }}>Nothing selected</p>
        <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 13.5, lineHeight: 1.5 }}>
          Click a flower on the canvas to change its color, size, angle and layer.
        </p>
      </div>
    );
  }

  const f = draft.flowers[selected];
  const idx = selected;
  // rank of this element in the stack: 1 = farthest back, draft.flowers.length = front
  const order = draft.flowers.map((_, i) => i).sort((a, b) => (draft.flowers[a].zIndex - draft.flowers[b].zIndex) || (a - b));
  const total = draft.flowers.length;
  const layerRank = order.indexOf(idx) + 1;

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <span className="ff-label">Flower</span>
        <strong style={{ fontSize: 15 }}>{catalog.flowers.find((x) => x.key === f.flower)?.name ?? f.flower}</strong>
      </div>

      {flowerType && flowerType.variants.length > 1 && (
        <div>
          <span className="ff-label">Color variant</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {flowerType.variants.map((v) => (
              <button
                key={v.key}
                className={`ff-swatch ${f.variant === v.key ? 'ff-swatch-active' : ''}`}
                style={{ background: `linear-gradient(135deg, ${v.colors.primary}, ${v.colors.secondary})` }}
                title={v.label}
                aria-label={v.label}
                onClick={() => patchFlower(idx, { variant: v.key })}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <span className="ff-label">Stem</span>
        <button
          className={`ff-chip ${f.stem ? 'ff-chip-active' : ''}`}
          style={{ fontSize: 12.5, padding: '5px 12px' }}
          aria-pressed={Boolean(f.stem)}
          onClick={() => patchFlower(idx, { stem: !f.stem })}
          title="Draw a stem from this element down into the wrapping"
        >
          {f.stem ? '● stem on' : '○ add stem'}
        </button>
      </div>

      <div>
        <span className="ff-label">Size · {f.scale.toFixed(2)}×</span>
        <input className="ff-range" type="range" min={0.3} max={2.5} step={0.05} value={f.scale}
          onChange={(e) => patchFlower(idx, { scale: Number(e.target.value) })} />
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="ff-label" style={{ marginBottom: 0 }}>Rotation · {Math.round(f.rotation)}°</span>
          <button className="ff-chip" style={{ fontSize: 11.5, padding: '2px 8px' }} onClick={() => patchFlower(idx, { rotation: 0 })}>reset 0°</button>
        </div>
        <input className="ff-range" style={{ marginTop: 6 }} type="range" min={-180} max={180} step={1} value={f.rotation}
          onChange={(e) => patchFlower(idx, { rotation: Number(e.target.value) })} />
      </div>

      <div>
        <span className="ff-label">Layer · {layerRank} of {total} (1 = farthest back, {total} = front)</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className="ff-chip" style={{ fontSize: 12, padding: '4px 10px' }} title="Bring to foreground"
            disabled={layerRank === total} onClick={() => moveLayer(idx, 'front')}>⤒ Bring to front</button>
          <button className="ff-chip" style={{ fontSize: 12, padding: '4px 10px' }} title="Move one layer forward"
            disabled={layerRank === total} onClick={() => moveLayer(idx, 'up')}>↑ Forward</button>
          <button className="ff-chip" style={{ fontSize: 12, padding: '4px 10px' }} title="Move one layer back"
            disabled={layerRank === 1} onClick={() => moveLayer(idx, 'down')}>↓ Backward</button>
          <button className="ff-chip" style={{ fontSize: 12, padding: '4px 10px' }} title="Send behind everything"
            disabled={layerRank === 1} onClick={() => moveLayer(idx, 'back')}>⤓ Send to back</button>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: 'var(--ink-soft)' }}>
        Drag to move · <strong>right-drag</strong> or the ↻ knob to rotate · <strong>scroll</strong> to resize · arrow keys nudge · [ ] rotate · + − scale
      </p>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="ff-btn" style={{ fontSize: 13, padding: '6px 12px' }} onClick={() => duplicateFlower(idx)}>Duplicate</button>
        <button className="ff-btn ff-btn-danger" style={{ fontSize: 13, padding: '6px 12px' }} onClick={() => removeFlower(idx)}>Remove</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- scene tab

function SceneTab({ draft, catalog, patch }: InspectorProps): ReactElement {
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <span className="ff-label">Background</span>
        <div className="ff-bg-grid">
          {catalog.backgrounds.map((b) => (
            <button
              key={b.key}
              className={`ff-bg-option ${draft.backgroundKey === b.key ? 'ff-bg-option-active' : ''}`}
              onClick={() => patch({ backgroundKey: b.key })}
              title={b.name}
              aria-label={b.name}
              aria-pressed={draft.backgroundKey === b.key}
            >
              <span
                className="ff-bg-preview"
                style={{
                  background: b.config.type === 'gradient'
                    ? `linear-gradient(${b.config.angle ?? 160}deg, ${b.config.colors.join(', ')})`
                    : b.config.colors[0],
                }}
              />
              <span className="ff-bg-name">{b.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="ff-label">Vibe</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {catalog.vibes.map((v) => (
            <button
              key={v.key}
              className={`ff-chip ${draft.vibeKey === v.key ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 12.5, padding: '5px 12px' }}
              title={`${v.name} · ${v.config.decorations === 'none' ? 'no decoration' : v.config.decorations} · ${v.config.motion} motion`}
              onClick={() => {
                const prev = catalog.vibes.find((x) => x.key === draft.vibeKey);
                const partial: Partial<BouquetDraft> = { vibeKey: v.key };
                // a vibe is a whole scene: it follows with its background and display font
                // when the current ones are still the previous vibe's suggestions
                if (prev && v.config.suggestedBackground && draft.backgroundKey === prev.config.suggestedBackground) {
                  partial.backgroundKey = v.config.suggestedBackground;
                }
                if (
                  prev && draft.typography.fontFamily === prev.config.fonts.display &&
                  v.config.fonts.display !== draft.typography.fontFamily
                ) {
                  partial.typography = {
                    ...draft.typography,
                    fontFamily: v.config.fonts.display as BouquetDraft['typography']['fontFamily'],
                  };
                }
                patch(partial);
              }}
            >
              {v.name}
            </button>
          ))}
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
          A vibe is a whole scene: ambient decoration (hearts, petals, sparkles, confetti, leaves, golden shimmer), motion feel, plus a suggested background and display font when you haven't picked your own yet.
        </p>
      </div>

      <div>
        <span className="ff-label">Wrapping</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          {(['cone', 'wrap', 'basket', 'none'] as const).map((s) => (
            <button key={s} className={`ff-chip ${draft.wrapping.style === s ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => patch({ wrapping: { ...draft.wrapping, style: s } })}>
              {s === 'none' ? 'no wrap' : s}
            </button>
          ))}
        </div>
        {draft.wrapping.style !== 'none' && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {WRAP_COLORS.map((c) => (
              <button key={c} className={`ff-swatch ${draft.wrapping.color === c ? 'ff-swatch-active' : ''}`}
                style={{ background: c }} aria-label={`wrap color ${c}`} onClick={() => patch({ wrapping: { ...draft.wrapping, color: c } })} />
            ))}
          </div>
        )}
      </div>

      <div>
        <span className="ff-label">Ribbon</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          {(['bow', 'ribbon', 'twine', 'none'] as const).map((s) => (
            <button key={s} className={`ff-chip ${draft.ribbon.style === s ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => patch({ ribbon: { ...draft.ribbon, style: s } })}>
              {s === 'none' ? 'no ribbon' : s}
            </button>
          ))}
        </div>
        {draft.ribbon.style !== 'none' && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {RIBBON_COLORS.map((c) => (
              <button key={c} className={`ff-swatch ${draft.ribbon.color === c ? 'ff-swatch-active' : ''}`}
                style={{ background: c }} aria-label={`ribbon color ${c}`} onClick={() => patch({ ribbon: { ...draft.ribbon, color: c } })} />
            ))}
          </div>
        )}
      </div>

      <div>
        <span className="ff-label">Gift box</span>
        <div className="ff-box-grid">
          {GIFTBOX_STYLES.map((b) => (
            <button
              key={b.key}
              type="button"
              className={`ff-box-option ${draft.giftbox.style === b.key ? 'ff-box-option-active' : ''}`}
              onClick={() => patch({ giftbox: { ...draft.giftbox, style: b.key } })}
              aria-label={`Gift box: ${b.label}`}
              aria-pressed={draft.giftbox.style === b.key}
              title={b.label}
            >
              <span className="ff-box-thumb">
                <GiftBox opening={false} style={b.key} boxColor={draft.giftbox.color} ribbonColor={draft.giftbox.ribbonColor} preview />
              </span>
              <span className="ff-box-name">{b.label}</span>
            </button>
          ))}
        </div>
        <span className="ff-label" style={{ marginTop: 12, display: 'block' }}>Box colour</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {Array.from(new Set([...WRAP_COLORS, '#d9bf9c', '#c99a6c', '#3b3632', '#4c3f61'])).map((c) => (
            <button key={c} type="button" className={`ff-swatch ${draft.giftbox.color === c ? 'ff-swatch-active' : ''}`}
              style={{ background: c }} aria-label={`box colour ${c}`} onClick={() => patch({ giftbox: { ...draft.giftbox, color: c } })} />
          ))}
        </div>
        <span className="ff-label" style={{ display: 'block' }}>Box ribbon</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {RIBBON_COLORS.map((c) => (
            <button key={c} type="button" className={`ff-swatch ${draft.giftbox.ribbonColor === c ? 'ff-swatch-active' : ''}`}
              style={{ background: c }} aria-label={`box ribbon colour ${c}`} onClick={() => patch({ giftbox: { ...draft.giftbox, ribbonColor: c } })} />
          ))}
        </div>
        <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
          The box the recipient opens — press <strong>Preview</strong> to see it in action.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- text tab

const FONTS: Array<{ key: BouquetDraft['typography']['fontFamily']; label: string; cls: string }> = [
  { key: 'display', label: 'Editorial', cls: 'ff-font-display' },
  { key: 'body', label: 'Clean', cls: 'ff-font-body' },
  { key: 'hand', label: 'Handwritten', cls: 'ff-font-hand' },
  { key: 'rounded', label: 'Rounded', cls: 'ff-font-rounded' },
];

const ANIMATIONS: Array<{ key: BouquetDraft['animation']['style']; label: string }> = [
  { key: 'fade', label: 'Soft fade' },
  { key: 'typewriter', label: 'Typewriter' },
  { key: 'float', label: 'Floating' },
  { key: 'letters', label: 'Bouncing letters' },
  { key: 'slide', label: 'Slide up' },
  { key: 'handwritten', label: 'Handwritten' },
];

function TextTab({ draft, patch }: InspectorProps): ReactElement {
  const [auditioning, setAuditioning] = useState(false);
  const auditionTimer = useRef<number | null>(null);
  useEffect(() => () => { stopPreview(); if (auditionTimer.current) window.clearTimeout(auditionTimer.current); }, []);
  const audition = () => {
    const mood = draft.animation.soundMood ?? 'musicbox';
    if (auditioning && isPreviewing()) {
      stopPreview(); setAuditioning(false);
      if (auditionTimer.current) window.clearTimeout(auditionTimer.current);
      return;
    }
    previewMood(mood, 6);
    setAuditioning(true);
    if (auditionTimer.current) window.clearTimeout(auditionTimer.current);
    auditionTimer.current = window.setTimeout(() => setAuditioning(false), 6300);
  };
  const t = draft.typography;
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <label>
        <span className="ff-label">Bouquet title (for you)</span>
        <input className="ff-input" value={draft.title} maxLength={120} onChange={(e) => patch({ title: e.target.value })} />
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <label>
          <span className="ff-label">Recipient</span>
          <input className="ff-input" value={draft.recipientName} maxLength={80} onChange={(e) => patch({ recipientName: e.target.value })} placeholder="Sarah" />
        </label>
        <label>
          <span className="ff-label">From (you)</span>
          <input className="ff-input" value={draft.senderName} maxLength={80} onChange={(e) => patch({ senderName: e.target.value })} placeholder="Your name" />
        </label>
      </div>
      <label>
        <span className="ff-label">Main message</span>
        <textarea className="ff-textarea" value={draft.mainMessage} maxLength={2000} rows={3}
          onChange={(e) => patch({ mainMessage: e.target.value })} placeholder="A little bouquet, a lot of love…" />
      </label>
      <label>
        <span className="ff-label">Secondary message</span>
        <textarea className="ff-textarea" value={draft.secondaryMessage} maxLength={2000} rows={2}
          onChange={(e) => patch({ secondaryMessage: e.target.value })} />
      </label>
      <label>
        <span className="ff-label">Signature</span>
        <input className="ff-input" value={draft.signature} maxLength={120}
          onChange={(e) => patch({ signature: e.target.value })} placeholder="with love, …" />
      </label>

      <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '4px 0' }} />

      <div>
        <span className="ff-label">Font</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FONTS.map((f) => (
            <button key={f.key} className={`ff-chip ${f.cls} ${t.fontFamily === f.key ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 13, padding: '5px 12px' }} onClick={() => patch({ typography: { ...t, fontFamily: f.key } })}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="ff-label">Text size</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['small', 'medium', 'large', 'xlarge'] as const).map((s) => (
            <button key={s} className={`ff-chip ${t.fontSize === s ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 12.5, padding: '5px 10px' }} onClick={() => patch({ typography: { ...t, fontSize: s } })}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="ff-label">Text color</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {TEXT_COLORS.map((c) => (
            <button key={c} className={`ff-swatch ${t.color === c ? 'ff-swatch-active' : ''}`}
              style={{ background: c }} aria-label={`text color ${c}`} onClick={() => patch({ typography: { ...t, color: c } })} />
          ))}
          <input className="ff-input" type="color" value={t.color} style={{ width: 42, padding: 2, height: 34 }}
            aria-label="custom text color" onChange={(e) => patch({ typography: { ...t, color: e.target.value } })} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <div>
          <span className="ff-label">Align</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['left', 'center', 'right'] as const).map((a) => (
              <button key={a} className={`ff-chip ${t.align === a ? 'ff-chip-active' : ''}`}
                style={{ fontSize: 12, padding: '4px 9px' }} onClick={() => patch({ typography: { ...t, align: a } })}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="ff-label">Position</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['below', 'over'] as const).map((p) => (
              <button key={p} className={`ff-chip ${t.position === p ? 'ff-chip-active' : ''}`}
                style={{ fontSize: 12, padding: '4px 9px' }} onClick={() => patch({ typography: { ...t, position: p } })}>
                {p === 'below' ? 'below' : 'over canvas'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <span className="ff-label">Message animation</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {ANIMATIONS.map((a) => (
            <button key={a.key} className={`ff-chip ${draft.animation.style === a.key ? 'ff-chip-active' : ''}`}
              style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => patch({ animation: { ...draft.animation, style: a.key } })}>
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="ff-label">Delay before message · {(draft.animation.delay / 1000).toFixed(1)}s</span>
        <input className="ff-range" type="range" min={0} max={6000} step={100} value={draft.animation.delay}
          onChange={(e) => patch({ animation: { ...draft.animation, delay: Number(e.target.value) } })} />
      </div>

      <div>
        <span className="ff-label">Opening sounds &amp; music</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className={`ff-chip ${draft.animation.sound !== false ? 'ff-chip-active' : ''}`}
            style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => patch({ animation: { ...draft.animation, sound: true } })}>
            On
          </button>
          <button type="button" className={`ff-chip ${draft.animation.sound === false ? 'ff-chip-active' : ''}`}
            style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => patch({ animation: { ...draft.animation, sound: false } })}>
            Off
          </button>
        </div>

        {draft.animation.sound !== false && (
          <>
            <span className="ff-label" style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span>Sound mood</span>
              <button
                type="button"
                className="ff-btn ff-btn-ghost"
                style={{ fontSize: 12, padding: '3px 10px' }}
                onClick={audition}
                title="Hear this mood: opening sounds + a few seconds of its music"
              >
                {auditioning ? '■ Stop' : '▶ Preview'}
              </button>
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SOUND_MOODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`ff-chip ${(draft.animation.soundMood ?? 'musicbox') === m.key ? 'ff-chip-active' : ''}`}
                  style={{ fontSize: 12.5, padding: '5px 12px' }}
                  title={m.blurb}
                  onClick={() => patch({ animation: { ...draft.animation, soundMood: m.key } })}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
              {SOUND_MOODS.find((m) => m.key === (draft.animation.soundMood ?? 'musicbox'))?.blurb}. Each mood has its own music loop and matching opening sounds (sparkle, pop, burst, chime) in the same key. The recipient can mute it any time.
            </p>
          </>
        )}
        {draft.animation.sound === false && (
          <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
            Silent gift — no opening sounds or music; the animation still plays.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- presets tab

function PresetsTab({ catalog, applyPreset, saveAsPreset, deletePreset, canSavePreset }: InspectorProps): ReactElement {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <span className="ff-label">Start from a preset</span>
        <div style={{ display: 'grid', gap: 8 }}>
          {catalog.presets.map((p) => {
            const builtin = Boolean(p.is_builtin ?? p.isBuiltin);
            return (
              <div key={p.id} className="ff-preset-row">
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 14 }}>{p.name}</strong>
                  {p.description && <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{p.description}</div>}
                  {builtin && <span className="ff-badge ff-badge-draft" style={{ marginTop: 4, fontSize: 10.5 }}>built-in</span>}
                </div>
                <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                  <button className="ff-btn" style={{ fontSize: 12.5, padding: '5px 12px' }} onClick={() => applyPreset(p.id)}>
                    Apply
                  </button>
                  {!builtin && (
                    <button className="ff-btn ff-btn-danger" style={{ fontSize: 12.5, padding: '5px 10px' }}
                      onClick={() => deletePreset(p.id)} aria-label={`Delete preset ${p.name}`}>
                      ✕
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
        <span className="ff-label">Save current bouquet as preset</span>
        <div style={{ display: 'grid', gap: 8 }}>
          <input className="ff-input" placeholder="Preset name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          <input className="ff-input" placeholder="Short description (optional)" value={desc} maxLength={200} onChange={(e) => setDesc(e.target.value)} />
          <button
            className="ff-btn ff-btn-primary"
            style={{ fontSize: 13, justifyContent: 'center' }}
            disabled={!canSavePreset || !name.trim() || saving}
            onClick={async () => { setSaving(true); await saveAsPreset(name.trim(), desc.trim()); setName(''); setDesc(''); setSaving(false); }}
          >
            {saving ? 'Saving…' : canSavePreset ? 'Save as preset' : 'Save the bouquet first'}
          </button>
        </div>
      </div>
    </div>
  );
}
