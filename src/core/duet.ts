/**
 * A second engine can double the lead, sing a harmony derived from
 * the melody or follow a written part.
 */
import type {Score} from './engine';
import {clampParam, defaultPatch, PARAM_ID, type Patch} from './params';
import type {Note} from './planner';
import {VOICE_PRESETS} from './presets';

export type DuetPart = 'off' | 'double' | 'octaveBelow' | 'fifthBelow' | 'thirdAbove' | 'custom';
export const DUET_PARTS: Array<[DuetPart, string]> = [['off', 'Off'], ['double', 'Double track'], ['octaveBelow', 'Octave below'], ['fifthBelow', 'Fifth below'], ['thirdAbove', 'Third above'], ['custom', 'Written part']];

export interface Duet {
  part: DuetPart;
  /** A voice preset id for the second singer. */
  voice: string;
  /** The written part (part = 'custom'); lyrics default to the song's. */
  notes: Note[];
  lyrics: string;
}

export function newDuet(): Duet {
  return {part: 'off', voice: 'baritone', notes: [], lyrics: ''};
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];

/** The second part's notes. A song's key is guessed from its last note (songs end on the tonic). */
export function duetNotes(melody: Note[], duet: Duet): Note[] {
  if (duet.part === 'off') return [];
  if (duet.part === 'custom') return duet.notes;
  if (duet.part === 'double') return melody.map(n => ({...n}));
  const sorted = [...melody].sort((a, b) => a.start - b.start);
  const tonic = sorted.length ? ((sorted[sorted.length - 1].midi % 12) + 12) % 12 : 0;
  const shift = (m: number) => {
    if (duet.part === 'octaveBelow') return m - 12;
    if (duet.part === 'fifthBelow') return m - 7;
    // A diatonic third above: two steps up the major scale of the key.
    const degree = MAJOR.indexOf((((m - tonic) % 12) + 12) % 12);
    if (degree < 0) return m + 4;
    const up = MAJOR[(degree + 2) % 7] + (degree + 2 >= 7 ? 12 : 0) - MAJOR[degree];
    return m + up;
  };
  return melody.map(n => ({...n, midi: Math.min(96, Math.max(36, shift(n.midi)))}));
}

export function duetVoice(duet: Duet, lead: Patch) {
  if (duet.part === 'double') {
    // Same singer and recording chain, with a slightly different delivery.
    const v = {...defaultPatch(), ...lead};
    return {...lead, breath: clampParam('breath', v.breath + 0.055),
      tenseness: clampParam('tenseness', v.tenseness - 0.035),
      vibratoRate: clampParam('vibratoRate', v.vibratoRate * 0.95)};
  }
  return (VOICE_PRESETS.find(v => v.id === duet.voice) ?? VOICE_PRESETS.find(v => v.id === 'baritone')!).voice;
}

/**
 * Offset a freshly planned second take, including consonants and directions.
 * A continuous, monotone time map keeps closures together and respects ties.
 * The preamble stays at zero and the release fits inside the song's 400 ms tail.
 */
export function doubleTake({events, length}: Score): Score {
  const take = events.slice();
  for (let i = 0; i < take.length; i += 4) {
    const t = events[i];
    if (t > 0) take[i] = t + 0.016 + 0.006 * Math.sin(3.7 * t);
    if (events[i + 1] === PARAM_ID.pitch) {
      const cents = -5 + 3 * Math.sin(4.1 * t);
      take[i + 2] = clampParam('pitch', events[i + 2] * 2 ** (cents / 1200));
    }
  }
  return {events: take, length};
}

// Shared by both worklets and offline renders. At the engine's 0.8 ceiling,
// even two identical peaks sum below full scale on either channel.
export const LEAD_GAIN = [0.76, 0.44] as const;
export const PARTNER_GAIN = [0.44, 0.76] as const;
type Stereo = [Float32Array, Float32Array];

export function mixDuet(lead: Stereo, partner: Stereo): Stereo {
  const n = Math.max(lead[0].length, partner[0].length);
  const mix = (ch: 0 | 1) => {
    const a = lead[ch], b = partner[ch];
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = LEAD_GAIN[ch] * (a[i] ?? 0) + PARTNER_GAIN[ch] * (b[i] ?? 0);
    return out;
  };
  return [mix(0), mix(1)];
}

export function validateDuet(input: unknown, validateNotes: (notes: unknown) => Note[]): Duet {
  const base = newDuet();
  if (input === undefined) return base;
  if (!input || typeof input !== 'object') throw new TypeError('song.duet must be an object');
  const d = {...base, ...(input as Record<string, unknown>)};
  if (!DUET_PARTS.some(([id]) => id === d.part)) throw new TypeError(`song.duet.part must be one of ${DUET_PARTS.map(p => p[0]).join(', ')}`);
  if (typeof d.voice !== 'string' || !VOICE_PRESETS.some(v => v.id === d.voice)) throw new TypeError(`song.duet.voice must be a voice preset id (${VOICE_PRESETS.map(v => v.id).join(', ')})`);
  if (typeof d.lyrics !== 'string' || d.lyrics.length > 2000) throw new TypeError('song.duet.lyrics must be text up to 2000 characters');
  return {part: d.part as DuetPart, voice: d.voice, notes: validateNotes(d.notes), lyrics: d.lyrics};
}
