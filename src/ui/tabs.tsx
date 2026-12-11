/** Mode console: Play / Speak / Sing. */
import React from 'react';
import type {PartName} from '../core/takes';
import type {Patch} from '../core/params';
import type {Plan, SongPlan} from '../core/planner';
import type {Mode, Project} from '../core/project';
import {PlayPanel, SingPanel, SpeakPanel} from './panels';
import {Icon} from './controls';
import {BeatPanel} from './BeatPanel';
import {BestiaryPanel} from './BestiaryPanel';
import type {Score} from '../core/engine';
import type {Beat} from '../core/beat';

export type Tab = Mode | 'bestiary';

interface Props {
  project: Project;
  mode: Tab;
  presets: React.ReactNode;
  controls: boolean;
  onVowel: (shape: Patch) => void;
  onMode: (m: Tab) => void;
  onCall: (score: Score) => void;
  live: Record<string, number> | null;
  agentKeys: Set<string>;
  onVoice: (p: Patch) => void;
  onShape: (p: Patch) => void;
  onTouch: (source: string, on: boolean) => void;
  onArticulation: (source: string, patch: Patch | null) => void;
  holding: boolean;
  onHold: (on: boolean) => void;
  latch: boolean;
  onLatch: (on: boolean) => void;
  running: boolean;
  speechPlan: Plan | null;
  songPlan: SongPlan | null;
  partName: PartName;
  onPart: (part: PartName) => void;
  onTake: (id: string) => void;
  onRemoveTake: () => void;
  songPosition: number;
  onSpeech: (s: Partial<Project['speech']>) => void;
  onSong: (s: Partial<Project['song']>) => void;
  onPlay: (m: Mode) => void;
  onStop: () => void;
  scorePlaying: boolean;
  position: number;
  ready: boolean;
  onPreviewNote: (midi: number) => void;
  liveSing: boolean;
  onLiveSing: (on: boolean) => void;
  nextSyllable: string;
  onLiveRestart: () => void;
  onTry: (symbol: string) => void;
  trying: string | null;
  onBeat: (b: Partial<Beat>) => void;
  onPad: (id: string) => void;
  beatStep: number;
}

const TABS: Array<[Exclude<Tab, 'ensemble'>, string, string]> = [['play', 'Play', 'Hold a shape and play notes'], ['speak', 'Speak', 'Phrases and phonemes'], ['sing', 'Sing', 'Lyrics on a melody'], ['beat', 'Beat', 'Beatbox pads and steps'], ['bestiary', 'Bestiary', 'Animal calls']];

export function PlaySpeakSingTabs(p: Props) {
  return (
    <section className="hvl-card hvl-console" aria-label="Instrument">
      <div className="hvl-tabs" role="tablist" aria-label="Instrument mode">
        {TABS.map(([m, label, hint]) => (
          <button key={m} role="tab" aria-selected={p.mode === m} className={`hvl-tab ${p.mode === m ? 'is-active' : ''}`} onClick={() => p.onMode(m)} title={hint} tabIndex={p.mode === m ? 0 : -1}
            onKeyDown={e => {
              const arrows = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
              if (!arrows.includes(e.key)) return;
              e.preventDefault();
              const index = TABS.findIndex(([key]) => key === m);
              const next = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 :
                (index + (e.key === 'ArrowLeft' ? -1 : 1) + TABS.length) % TABS.length;
              p.onMode(TABS[next][0]);
              (e.currentTarget.parentElement!.children[next] as HTMLElement).focus();
            }}>
            {Icon[m === 'play' ? 'voice' : m]}{label}
          </button>
        ))}
      </div>
      {p.presets}
      {p.mode === 'play' && (
        <PlayPanel controls={p.controls} onVowel={p.onVowel} project={p.project} live={p.live} agentKeys={p.agentKeys} onVoice={p.onVoice} onShape={p.onShape} onTouch={p.onTouch} onArticulation={p.onArticulation} holding={p.holding} onHold={p.onHold}
          latch={p.latch} onLatch={p.onLatch} running={p.running} />
      )}
      {p.mode === 'speak' && (
        <SpeakPanel project={p.project} plan={p.speechPlan} onChange={p.onSpeech} onSpeak={() => p.onPlay('speak')} onStop={p.onStop}
          playing={p.scorePlaying} position={p.position} ready={p.ready} onTry={p.onTry} trying={p.trying} />
      )}
      {p.mode === 'bestiary' && <BestiaryPanel onCall={p.onCall} onStop={p.onStop} playing={p.scorePlaying} ready={p.ready} />}
      {p.mode === 'beat' && (
        <BeatPanel beat={p.project.beat} onChange={p.onBeat} onPlay={() => p.onPlay('beat')} onStop={p.onStop} onPad={p.onPad}
          playing={p.scorePlaying} step={p.scorePlaying ? p.beatStep : -1} ready={p.ready} />
      )}
      {p.mode === 'sing' && (
        <SingPanel key={(p.project.activeTake ?? 'song') + p.partName} project={p.project} partName={p.partName} onPart={p.onPart} onTake={p.onTake} onRemoveTake={p.onRemoveTake} plan={p.songPlan} onVoice={p.onVoice} onChange={p.onSong} onSing={() => p.onPlay('sing')} onStop={p.onStop}
          playing={p.scorePlaying} position={p.songPosition} ready={p.ready} onPreviewNote={p.onPreviewNote}
          liveSing={p.liveSing} onLiveSing={p.onLiveSing} nextSyllable={p.nextSyllable} onLiveRestart={p.onLiveRestart} />
      )}
    </section>
  );
}
