import {readMelody} from '../core/ensemble';
import type {Patch} from '../core/params';
import {planSong} from '../core/planner';
import {VOICE_PRESETS} from '../core/presets';
import type {Lexicon} from '../core/text';
import type {Playback} from './controller';

/** "Paper Moon", four bars in A minor. The lead auditions the selected
 * voice over a syncopated baritone part. Neither replaces the user's score. */
export function audition(voice: Patch, lexicon: Lexicon): Playback {
  const bpm = 116;
  const lead = planSong(readMelody([
    'E4:0.5 A4:0.75 C5:0.25 B4:0.5 A4:1.5 r:0.5',
    'G4:0.5 E4:0.5 D4:0.5 E4:1.5 r:1',
    'E4:0.5 A4:0.5 C5:0.5 D5:0.5 E5:1 C5:0.5 B4:0.5',
    'G4:0.5 A4:2.75',
  ].join(' ')), 'doo bee doo bee bop moon shines so bright sing me a tune in the pale moon light', lexicon, {voice, bpm});
  const bass = {...VOICE_PRESETS.find(p => p.id === 'baritone')!.voice, gain: 0.47, mic: 0.22};
  const response = planSong(readMelody([
    'A2:0.75 r:0.25 E3:0.5 A3:0.75 r:0.25 E3:0.5 G3:0.5 E3:0.5',
    'C3:0.75 r:0.25 G3:0.5 C4:1 r:0.5 G3:0.5 E3:0.5',
    'F2:0.75 r:0.25 C3:0.5 F3:0.75 r:0.25 C3:0.5 E3:0.5 G3:0.5',
    'E3:0.5 A2:2.75',
  ].join(' ')), 'dum [B+AA] doom [T+S] doo [B+AA] dum [B+AA] doom doo [B+AA] dum [B+AA] doom [T+S] doo [B+AA] doo doom', lexicon, {voice: bass, bpm});
  return {score: lead.score, cues: lead.cues, beat: 60 / bpm, second: {score: response.score, voice: bass}};
}
