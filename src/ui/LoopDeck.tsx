import React, {useEffect, useMemo, useRef, useState, useSyncExternalStore} from 'react';
import type {Project} from '../core/project';
import {projectScore} from '../core/project';
import type {Lexicon} from '../core/text';
import {MAX_LAYERS, MAX_SECONDS, mixLoop} from '../performance/loops';
import type {VoiceAudio} from './audio';
import {Icon} from './controls';
import {saveBlob} from './ensemble-audio';

function Wave({buffer, progress}: {buffer: AudioBuffer; progress: number}) {
  const bars = useMemo(() => {
    const l = buffer.getChannelData(0), r = buffer.getChannelData(1);
    const peaks = new Float32Array(88);
    for (let i = 0; i < l.length; i++) {
      const bin = Math.floor(i * peaks.length / l.length);
      peaks[bin] = Math.max(peaks[bin], Math.abs(l[i]), Math.abs(r[i]));
    }
    const max = Math.max(0.01, ...peaks);
    return Array.from(peaks, (v, i) => {
      const h = Math.max(0.5, Math.sqrt(v / max) * 14);
      return 'M' + (i * 3 + 1) + ' ' + (15 - h) + 'v' + h * 2;
    }).join('');
  }, [buffer]);
  return <svg viewBox="0 0 264 30" preserveAspectRatio="none" aria-hidden>
    <path stroke="currentColor" strokeWidth="2" d={bars} />
    <path stroke="var(--hvl-fg)" strokeWidth="1.5" d={'M' + progress * 264 + ' 0v30'} />
  </svg>;
}

interface Props {
  audio: VoiceAudio;
  ensureAudio: () => Promise<boolean>;
  project: Project;
  lexicon: Lexicon | null;
  instrument: string;
  stopPerformance: () => void;
}

export function LoopDeckPanel({audio, ensureAudio, project, lexicon, instrument, stopPerformance}: Props) {
  const {deck} = audio;
  const {playing, recording, layers, removed, message} = useSyncExternalStore(deck.subscribe, deck.snapshot);
  const [starting, setStarting] = useState(false);
  const revision = useRef(0);
  useEffect(() => {
    const cancel = () => { revision.current++; setStarting(false); deck.stop(); };
    const hide = () => { if (document.hidden) cancel(); };
    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('blur', cancel);
      document.removeEventListener('visibilitychange', hide);
      revision.current++;
      deck.stop();
    };
  }, [deck]);
  const run = async (start: () => void) => {
    const token = ++revision.current;
    setStarting(true);
    const ok = await ensureAudio();
    if (token !== revision.current) return;
    setStarting(false);
    if (!ok || !audio.running) return;
    audio.claim();
    start();
  };
  const beat = () => {
    if (!lexicon) return;
    const {score} = projectScore(project, lexicon, 'beat');
    // An auditioning sequencer would double the beat and trip the next overdub.
    stopPerformance();
    void deck.beat(score, project.beat.steps.length * 15 / project.beat.bpm, project.beat.bpm);
  };
  const save = () => {
    const bytes = mixLoop(layers);
    saveBlob(new Blob([bytes as BlobPart], {type: 'audio/wav'}), (project.name.replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'voice') + '-loop.wav');
  };
  const duration = layers[0]?.buffer.duration ?? 0;
  const busy = recording !== 'idle';
  const capturing = recording === 'recording';
  const full = layers.length >= MAX_LAYERS;
  const hint = message || (recording === 'rendering' ? 'Rendering the beat…' :
    recording === 'armed' ? 'Play a sound to begin recording.' :
    capturing ? (duration ? 'Recording one cycle' : 'Finish to set the loop length') :
    !duration ? 'Record the instrument or start with your beat.' :
    full ? 'All four layers in use.' : 'Record another layer over this loop.');
  return (
    <section aria-label="Loop deck" className={'hvl-card hvl-deck' + (capturing || recording === 'armed' ? ' is-recording' : '')}>
      <div className="hvl-deck-head">
        <h2>{Icon.layers} Loop deck</h2>
        <div className="hvl-transport">
          <button className={'hvl-btn hvl-record' + (busy ? ' is-on' : '')} disabled={starting || full}
            onClick={() => capturing ? deck.finish() : busy ? deck.cancel() : void run(() => deck.arm(instrument))}>
            {capturing ? Icon.stop : <i />}{capturing ? 'Finish' : busy ? 'Cancel' : duration ? 'Overdub' : 'Record'}
          </button>
          {!duration && !busy && <button className="hvl-btn" disabled={starting || !lexicon || !project.beat.steps.some(Boolean)}
            title="Loop a copy of the Beat sequencer pattern" onClick={() => void run(beat)}>{Icon.beat} Use beat</button>}
          {!!duration && <button className="hvl-btn" disabled={starting} onClick={() => playing ? deck.stop() : void run(() => deck.play())}>
            {playing ? Icon.stop : Icon.play}{playing ? 'Stop loop' : 'Play loop'}</button>}
          {(capturing || !!duration) && <output>{(capturing ? deck.elapsed : deck.position).toFixed(1)} / {(duration || MAX_SECONDS).toFixed(1)} s</output>}
        </div>
        <span role="status" className="hvl-note">{hint}</span>
        {removed && !busy && <button className="hvl-btn" onClick={() => deck.undoRemove()}>Undo removal</button>}
        {!duration && !busy && !removed && <span className="hvl-tape-slots" aria-label="Four empty layers">
          {[1, 2, 3, 4].map(n => <i key={n}>0{n}</i>)}
        </span>}
        {!!duration && <button className="hvl-btn hvl-save-loop" disabled={busy || !layers.some(l => !l.muted && l.volume)}
          onClick={save}>{Icon.download} Save loop WAV</button>}
      </div>
      {!!duration && <>
        <div className="hvl-layers">
          {layers.map((layer, i) => <div key={i} className={'hvl-layer' + (layer.muted ? ' is-muted' : '')}>
            <div>
              <b>0{i + 1}</b> <span>{layer.name}</span>
              <button className="hvl-btn is-ghost" aria-label={'Mute layer ' + (i + 1)} title="Mute layer" aria-pressed={layer.muted}
                onClick={() => deck.adjust(layer, {muted: !layer.muted})}>{layer.muted ? Icon.mute : Icon.volume}</button>
              <button className="hvl-btn is-ghost" aria-label={'Remove layer ' + (i + 1)} title="Remove layer" disabled={busy}
                onClick={() => deck.remove(layer)}>{Icon.trash}</button>
            </div>
            <Wave buffer={layer.buffer} progress={deck.position / duration} />
            <input className="hvl-range" type="range" aria-label={'Layer ' + (i + 1) + ' volume'} min="0" max="1" step=".01" value={layer.volume}
              style={{'--p': (100 * layer.volume) + '%'} as React.CSSProperties} onChange={e => deck.adjust(layer, {volume: e.target.valueAsNumber})} />
          </div>)}
        </div>
        <small className="hvl-note">Layers stay in this window. Save the mix before closing or changing conversations.</small>
      </>}
    </section>
  );
}
