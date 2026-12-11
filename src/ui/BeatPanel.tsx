/** Beat mode: pads and a step sequencer for one mouth (one sound per step). */
import React, {useState} from 'react';
import {BEAT_PRESETS, BEAT_SOUNDS, type Beat} from '../core/beat';
import {Icon, Range} from './controls';

interface Props {
  beat: Beat;
  onChange: (b: Partial<Beat>) => void;
  onPlay: () => void;
  onStop: () => void;
  onPad: (id: string) => void;
  playing: boolean;
  /** Step being played, or -1. */
  step: number;
  ready: boolean;
}

export function BeatPanel({beat, onChange, onPlay, onStop, onPad, playing, step, ready}: Props) {
  const [hint, setHint] = useState('Press a pad to play it');
  const toggle = (i: number, id: string) => {
    const steps = [...beat.steps];
    steps[i] = steps[i] === id ? '' : id;
    onChange({steps});
  };
  return (
    <div className="hvl-panel hvl-beat">
      <div className="hvl-row">
        {playing ? <button className="hvl-btn" onClick={onStop}>{Icon.stop} Stop</button>
          : <button className="hvl-btn is-primary" onClick={onPlay} disabled={!ready || !beat.steps.some(Boolean)}>{Icon.play} Play</button>}
        <button className={`hvl-btn ${beat.loop ? 'is-on' : ''}`} onClick={() => onChange({loop: !beat.loop})} aria-pressed={beat.loop}>{Icon.loop} Loop</button>
        <select className="hvl-select" aria-label="Beat pattern" value={BEAT_PRESETS.find(p => p.steps.join() === beat.steps.join())?.id ?? ''}
          onChange={e => onChange({steps: [...BEAT_PRESETS.find(p => p.id === e.target.value)!.steps]})}>
          <option value="" disabled>Custom</option>
          {BEAT_PRESETS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <Range label="Tempo" value={beat.bpm} min={50} max={200} step={1} format={v => Math.round(v) + ' bpm'} onChange={v => onChange({bpm: v})} />
      </div>
      <div className="hvl-pads">
        {BEAT_SOUNDS.map(s => (
          <button key={s.id} className="hvl-pad-btn" onPointerDown={e => { e.preventDefault(); setHint(s.help); onPad(s.id); }}
            onFocus={() => setHint(s.help)} onPointerEnter={() => setHint(s.help)}
            onClick={e => { if (e.detail === 0) onPad(s.id); }} title={s.help} aria-label={s.label} disabled={!ready}>
            <span>{s.phones}</span>{s.label}
          </button>
        ))}
      </div>
      <span className="hvl-note">{hint}</span>
      <div className="hvl-section-title">
        <h3>Sequencer</h3>
        <span>{beat.steps.length} steps · one sound at a time</span>
        <button className="hvl-btn is-ghost" onClick={() => onChange({steps: beat.steps.map(() => '')})}>Clear</button>
      </div>
      <div className="hvl-seq" role="grid" aria-label="Step sequencer" style={{'--steps': beat.steps.length} as React.CSSProperties}>
        {BEAT_SOUNDS.map(s => (
          <div key={s.id} className="hvl-seq-row" role="row">
            <span className="hvl-seq-label">{s.label}</span>
            {beat.steps.map((id, i) => (
              <button key={i} role="gridcell" aria-pressed={id === s.id} aria-label={`${s.label}, step ${i + 1}`}
                className={`hvl-seq-cell ${id === s.id ? 'is-on' : ''} ${i % 4 === 0 ? 'is-beat' : ''} ${i === step ? 'is-now' : ''}`}
                onClick={() => toggle(i, s.id)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
