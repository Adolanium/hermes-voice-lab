import React, {useMemo, useState} from 'react';
import type {TractResponse} from '../core/engine';
import {VOICE_PARAMS, type Patch} from '../core/params';
import {VOICE_PRESETS} from '../core/presets';
import {Icon, useCanvas} from './controls';

export function PresetBar({voice, saved, apply, save, editing, onEdit, canEdit}: {
  voice: Patch; saved: Array<{name: string; voice: Patch}>; apply: (id: string) => void;
  save: (name: string) => void; editing: boolean; onEdit: () => void; canEdit: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const presets = useMemo(() => [...VOICE_PRESETS, ...saved.map(p => ({...p, id: 'user:' + p.name, description: 'Saved voice'}))], [saved]);
  const index = useMemo(() => presets.findIndex(p => VOICE_PARAMS.every(k => p.voice[k] === voice[k])), [presets, voice]);
  const current = presets[index];
  const step = (by: number) => apply(presets[((index < 0 && by < 0 ? 0 : index) + presets.length + by) % presets.length].id);
  return <div className="hvl-presets">
    {draft === null ? <>
      <span className="hvl-kicker">Voice</span>
      <div className="hvl-switcher">
        <button aria-label="Previous voice" onClick={() => step(-1)}>{Icon.left}</button>
        <label title={current?.description ?? 'Modified voice'}>
          <span>{current?.name ?? 'Custom'}</span>{Icon.down}
          <select aria-label="Voice presets" value={current?.id ?? ''} onChange={e => apply(e.target.value)}>
            <option value="" disabled>Custom</option>
            <optgroup label="Built-in">{VOICE_PRESETS.map(p => <option key={p.id} value={p.id}>{p.name} — {p.description}</option>)}</optgroup>
            {!!saved.length && <optgroup label="Saved">{saved.map(p => <option key={p.name} value={'user:' + p.name}>{p.name}</option>)}</optgroup>}
          </select>
        </label>
        <button aria-label="Next voice" onClick={() => step(1)}>{Icon.right}</button>
      </div>
      <button className="hvl-btn is-ghost" onClick={() => setDraft('')} aria-label="Save voice preset" title="Save voice preset">{Icon.save}<span>Save preset</span></button>
    </> : <form onSubmit={e => {e.preventDefault(); save(draft); setDraft(null);}}>
      <input className="hvl-input" autoFocus value={draft} placeholder="Preset name" maxLength={60} aria-label="Preset name"
        onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Escape' && setDraft(null)} />
      <button className="hvl-btn is-primary" type="submit" disabled={!draft.trim()}>Save</button>
      <button className="hvl-btn is-ghost" aria-label="Cancel" type="button" onClick={() => setDraft(null)}>{Icon.close}</button>
    </form>}
    {canEdit && <button className={'hvl-btn hvl-tune' + (editing ? ' is-on' : '')} aria-expanded={editing} onClick={onEdit}>
      {editing ? Icon.close : Icon.tune}{editing ? 'Done' : 'Controls'}
    </button>}
  </div>;
}

/** The small plot stays meaningful before audio starts: it shows the modeled
 * frequency response, using the same data as Analysis. */
export function ResponseTrace({model}: {model: TractResponse | null}) {
  const path = useMemo(() => {
    if (!model) return '';
    const m = model.magnitude;
    const peak = Math.max(...m);
    return Array.from(m, (v, i) => (i ? 'L' : 'M') + (i * 144 / (m.length - 1)).toFixed(1) + ' ' + (2 + 35 * Math.min(1, (peak - v) / 50)).toFixed(1)).join('');
  }, [model]);
  return <svg className="hvl-trace" viewBox="0 0 144 40" role="img" aria-label="Modeled frequency response up to 8 kHz">
    <path d="M0 38H144M0 20H144M36 0V38M72 0V38M108 0V38" stroke="currentColor" opacity=".25" strokeDasharray="2 3" />
    {path && <>
      <path d={path + 'V38H0Z'} fill="currentColor" opacity=".11" />
      <path d={path} stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" />
    </>}
  </svg>;
}

/** The analyser sits after both players and the loop returns, before monitor volume. */
export function OutputMeter({analyser}: {analyser: AnalyserNode | null}) {
  const samples = useMemo(() => new Float32Array(1024), []);
  const ref = useCanvas((ctx, w, h) => {
    let peak = 0;
    if (analyser) {
      analyser.getFloatTimeDomainData(samples);
      for (const v of samples) peak = Math.max(peak, Math.abs(v));
    }
    const db = 20 * Math.log10(peak);
    const bars = 16;
    for (let i = 0; i < bars; i++) {
      const active = db >= (i - bars + 1) * 3;
      ctx.fillStyle = !active ? '#8888804d' : i === bars - 1 ? '#fa493b' : i >= 12 ? '#f49e25' : '#21af7b';
      ctx.fillRect(i * w / bars, 1, w / bars - 1.5, h - 2);
    }
  }, [analyser], !!analyser);
  return <canvas ref={ref} className="hvl-meter" aria-label="Instrument and loop output level" title="Output level before monitor volume" />;
}
