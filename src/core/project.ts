/**
 * Project document: the voice, the held shape (Play), a phrase (Speak) and a
 * song (Sing). Shared by the desktop UI, the Node renderer and agent tools.
 */
import {defaultPatch, PARAM_NAMES, validatePatch, type Patch} from './params';
import {planSong, planSpeech, planSustain, type LyricCue, type Note, type SongStyle} from './planner';
import {SIGNATURE, VOWEL_PRESETS} from './presets';
import type {Score} from './engine';
import type {Lexicon} from './text';
import type {ImportedScore} from './score-import';
import {beatSong, newBeat, validateBeat, type Beat} from './beat';
import {doubleTake, duetNotes, duetVoice, newDuet, validateDuet, type Duet} from './duet';

import {validateDirections, type WordDirection} from './direction';
import {validateTakes, type JamTake} from './takes';
import {readMelody, validateEnsemble, type Ensemble} from './ensemble';
import {planShow} from './show';

export type Mode = 'play' | 'speak' | 'sing' | 'beat' | 'ensemble';

export interface Project {
  version: 2;
  name: string;
  mode: Mode;
  voice: Patch;
  shape: Patch;
  speech: {text: string; phonemes: boolean; rate: number; expression: number};
  song: {bpm: number; lyrics: string; notes: Note[]; loop: boolean; style: SongStyle; duet: Duet; directions?: WordDirection[]};
  ensemble?: Ensemble;
  takes?: JamTake[];
  activeTake?: string;
  /** Beatbox pattern (Beat mode). */
  beat: Beat;
  /** Seconds rendered for Play mode exports. */
  sustain: number;
}

/** A song may be six minutes long (it renders at about 18 times real time). */
export const LIMITS = {notes: 2048, text: 1000, lyrics: 8000, seconds: 360, name: 120};

/** Original demonstration material. */
export const DEMO_PHRASE = 'Hello there! I shape every sound with my tongue, my lips and a little breath. Shall we sing?';
export const DEMO_LYRICS = 'Ev-ery qui-et sig-nal finds a way to sing, o-pen up the morn-ing light';
export const DEMO_NOTES: Note[] = [
  // An original 4/4 melody in C major (beats).
  [0, 0.5, 64], [0.5, 0.5, 67], [1, 0.5, 69], [1.5, 0.5, 67], [2, 1, 72], [3, 0.5, 71], [3.5, 0.5, 69],
  [4, 0.5, 67], [4.5, 0.5, 64], [5, 1, 62], [6, 2, 64],
  [8.5, 0.5, 60], [9, 0.5, 62], [9.5, 0.5, 64], [10, 1, 67], [11, 0.5, 69], [11.5, 0.5, 71], [12, 3, 72],
].map(([start, length, midi]) => ({start, length, midi}));

/**
 * An original novelty scat song for showing off the articulators: every line
 * works a different part of the mouth (tongue, lips, nose, jaw).
 */
const SILLY: Array<[string, number, number, number]> = [
  // [syllable, start beat, length beats, MIDI]
  ['doo', 0, 0.5, 67], ['bee', 0.5, 0.5, 69], ['doo', 1, 0.5, 67], ['bee', 1.5, 0.5, 64], ['wah', 2, 1, 72], ['-', 3, 1, 65],
  ['shoo', 4, 0.5, 60], ['bop', 4.5, 0.5, 64], ['shoo', 5, 0.5, 62], ['bop', 5.5, 0.5, 65], ['bah!', 6, 1.5, 67],
  ['my', 8, 0.5, 64], ['tongue', 8.5, 0.5, 65], ['goes', 9, 0.5, 67], ['la', 9.5, 0.5, 72], ['la', 10, 0.5, 74], ['la!', 10.5, 1, 76],
  ['my', 12, 0.5, 64], ['lips', 12.5, 0.5, 65], ['go', 13, 0.5, 67], ['boop', 13.5, 0.5, 60], ['boop', 14, 0.5, 60], ['boop!', 14.5, 1, 55],
  ['my', 16, 0.5, 64], ['nose', 16.5, 0.5, 65], ['goes', 17, 0.5, 67], ['hum', 17.5, 0.5, 71], ['hum!', 18, 1.5, 67],
  ['my', 20, 0.5, 64], ['jaw', 20.5, 0.5, 65], ['goes', 21, 0.5, 67], ['wah', 21.5, 0.5, 72], ['wah', 22, 0.5, 70], ['woo', 22.5, 1, 67], ['-', 23.5, 0.5, 60],
  ['bee', 24, 0.5, 72], ['bop', 24.5, 0.5, 67], ['bee', 25, 0.5, 74], ['boop', 25.5, 0.5, 67], ['hey!', 26, 0.75, 76], ['ho!', 27, 0.75, 64],
  ['yay', 28, 1.5, 72], ['-', 29.5, 2.5, 76],
];
export const SILLY_SONG: Project['song'] = {
  bpm: 132,
  lyrics: SILLY.map(s => s[0]).join(' '),
  notes: SILLY.map(([, start, length, midi]) => ({start, length, midi})),
  loop: false,
  style: 'cartoon',
  duet: newDuet(),
};

// Two four-beat bars per phrase. The held notes carry “me” and “hand”
// across a pitch change, including the final /nd/ of “hand”.
export const STARS_SONG: Project['song'] = {
  bpm: 82,
  lyrics: 'Stay with me - till the stars fade, hold my hand - in the soft moon light',
  notes: readMelody('E4:1 G4:0.5 A4:1.5 C5:0.75 B4:0.5 A4:0.25 G4:1 E4:1.75 r:0.75 ' +
    'D4:0.5 E4:0.5 A4:1.5 G4:1 E4:0.25 D4:0.25 F4:0.75 E4:0.75 C4:2.5'),
  loop: false,
  style: 'natural',
  duet: {...newDuet(), part: 'double'},
};

export function newProject(name = 'Untitled voice'): Project {
  return {
    version: 2,
    name,
    mode: 'play',
    voice: {...SIGNATURE},
    shape: {...VOWEL_PRESETS.find(v => v.id === 'aa')!.shape},
    speech: {text: DEMO_PHRASE, phonemes: false, rate: 1, expression: 0.6},
    song: {bpm: 96, lyrics: DEMO_LYRICS, notes: DEMO_NOTES.map(n => ({...n})), loop: false, style: 'natural', duet: newDuet()},
    beat: newBeat(),
    sustain: 2,
  };
}

const num = (v: unknown, lo: number, hi: number, label: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw new RangeError(`${label} must be a number from ${lo} to ${hi}`);
  return v;
};

/** Validate and normalise untrusted input (agent tools, imports, storage). */
export function validateProject(input: unknown): Project {
  if (!input || typeof input !== 'object') throw new TypeError('Project must be an object');
  const p = input as Record<string, any>;
  const base = newProject();
  const allowed = new Set(['version', 'name', 'mode', 'voice', 'shape', 'speech', 'song', 'beat', 'sustain', 'takes', 'activeTake', 'ensemble']);
  for (const k of Object.keys(p)) if (!allowed.has(k)) throw new TypeError(`Unknown project field "${k}"`);
  if (p.version !== undefined && p.version !== 2) throw new TypeError('Unsupported project version');
  const name = p.name ?? base.name;
  if (typeof name !== 'string' || name.length > LIMITS.name) throw new TypeError(`name must be text up to ${LIMITS.name} characters`);
  const mode = p.mode ?? base.mode;
  if (!['play', 'speak', 'sing', 'beat', 'ensemble'].includes(mode)) throw new TypeError('mode must be play, speak, sing, beat or ensemble');
  const speech = {...base.speech, ...(p.speech ?? {})};
  if (typeof speech.text !== 'string' || speech.text.length > LIMITS.text) throw new TypeError(`speech.text must be up to ${LIMITS.text} characters`);
  if (typeof speech.phonemes !== 'boolean') throw new TypeError('speech.phonemes must be true or false');
  num(speech.rate, 0.4, 2.5, 'speech.rate');
  num(speech.expression, 0, 1, 'speech.expression');
  const song = {...base.song, ...(p.song ?? {})};
  num(song.bpm, 30, 240, 'song.bpm');
  if (typeof song.lyrics !== 'string' || song.lyrics.length > LIMITS.lyrics) throw new TypeError(`song.lyrics must be up to ${LIMITS.lyrics} characters`);
  if (typeof song.loop !== 'boolean') throw new TypeError('song.loop must be true or false');
  if (!['natural', 'cartoon', 'yodel'].includes(song.style)) throw new TypeError('song.style must be natural, cartoon or yodel');
  if (!Array.isArray(song.notes) || song.notes.length > LIMITS.notes) throw new TypeError(`song.notes must be a list of at most ${LIMITS.notes}`);
  const checkNotes = (list: unknown, maxStart = 1024): Note[] => {
    if (!Array.isArray(list) || list.length > LIMITS.notes) throw new TypeError(`song.notes must be a list of at most ${LIMITS.notes}`);
    return list.map((n: any, i: number) => {
      if (!n || typeof n !== 'object') throw new TypeError(`note ${i} must be an object`);
      return {start: num(n.start, 0, maxStart, `note ${i} start`), length: num(n.length, 0.0625, 64, `note ${i} length`), midi: Math.round(num(n.midi, 36, 96, `note ${i} midi`))};
    });
  };
  const notes = checkNotes(song.notes);
  const ensemble = p.ensemble === undefined ? undefined : validateEnsemble(p.ensemble, list => checkNotes(list, 1440));
  if (mode === 'ensemble' && !ensemble) throw new Error('The clip needs an arrangement.');
  const takes = validateTakes(p.takes, checkNotes);
  if (p.activeTake !== undefined && !takes.some(t => t.id === p.activeTake)) throw new TypeError('Unknown active take');
  const directions = validateDirections(song.directions);
  const duet = validateDuet(song.duet, checkNotes);
  const seconds = notes.reduce((m, n) => Math.max(m, ((n.start + n.length) * 60) / song.bpm), 0);
  if (seconds > LIMITS.seconds) throw new RangeError(`Song is longer than ${LIMITS.seconds} seconds`);
  return {
    version: 2,
    name,
    mode,
    voice: {...SIGNATURE, ...validatePatch(p.voice ?? base.voice, 'voice')},
    shape: {...validatePatch(p.shape ?? base.shape, 'shape')},
    speech,
    song: {bpm: song.bpm, lyrics: song.lyrics, loop: song.loop, style: song.style, notes, duet, ...(directions.length ? {directions} : {})},
    ...(ensemble ? {ensemble} : {}),
    ...(takes.length ? {takes} : {}), ...(p.activeTake ? {activeTake: p.activeTake} : {}),
    beat: validateBeat(p.beat),
    sustain: num(p.sustain ?? base.sustain, 0.2, 30, 'sustain'),
  };
}

/**
 * An imported score (MusicXML or MIDI, see score-import.ts) as a song that fits the project's
 * limits: the tempo is brought into range and a score that is too long is cut at the limit.
 * `messages` says in plain words what was changed.
 */
export function songFromScore(score: ImportedScore, maxStart = 1024): {song: Pick<Project['song'], 'bpm' | 'notes' | 'lyrics'>; messages: string[]} {
  const messages = [...score.warnings];
  let bpm = score.bpm;
  let scale = 1;
  // A tempo outside 30–240 is halved or doubled with the note lengths, so the song sounds the same.
  while (bpm * scale > 240) scale /= 2;
  while (bpm * scale < 30) scale *= 2;
  bpm = Math.round(bpm * scale * 1000) / 1000;
  const beats = (LIMITS.seconds * bpm) / 60;
  let notes = score.notes.map(n => ({start: n.start * scale, length: Math.min(64, Math.max(0.0625, n.length * scale)), midi: n.midi}));
  const kept = notes.filter(n => n.start + n.length <= Math.min(beats, maxStart + 64) && n.start <= maxStart).slice(0, LIMITS.notes);
  if (kept.length < notes.length) messages.push(`The score is longer than a song can be (${LIMITS.seconds / 60} minutes, ${LIMITS.notes} notes): the first ${kept.length} of ${notes.length} notes were imported.`);
  notes = kept;
  // One lyric token can cover several notes ("hel-lo"), so cut the words by counting syllables loosely.
  let lyrics = score.lyrics;
  if (lyrics.length > LIMITS.lyrics) lyrics = lyrics.slice(0, lyrics.lastIndexOf(' ', LIMITS.lyrics));
  return {song: {bpm, notes, lyrics}, messages};
}

/** The duet's second singer (Sing mode), or null when there is none. */
export function duetScore(project: Project, lexicon: Lexicon): {score: Score; voice: Patch} | null {
  if (project.activeTake) return null;
  const duet = project.song.duet;
  const notes = duetNotes(project.song.notes, duet);
  if (!notes.length) return null;
  const voice = duetVoice(duet, project.voice);
  const plan = planSong(notes, duet.part === 'custom' && duet.lyrics ? duet.lyrics : project.song.lyrics, lexicon, {bpm: project.song.bpm, voice, style: project.song.style, directions: duet.part === 'custom' && duet.lyrics ? undefined : project.song.directions});
  return {score: duet.part === 'double' ? doubleTake(plan.score) : plan.score, voice};
}

/** Build the engine score for the project's current mode. */
export function projectScore(project: Project, lexicon: Lexicon, mode: Mode = project.mode): {score: Score; warnings: string[]; cues?: LyricCue[]} {
  if (mode === 'ensemble') throw new Error('Use planEnsemble for a multi-singer arrangement.');
  if (mode === 'speak') {
    const plan = planSpeech(project.speech.text, lexicon, {voice: project.voice, rate: project.speech.rate, expression: project.speech.expression, phonemes: project.speech.phonemes});
    return {score: plan.score, warnings: plan.warnings};
  }
  if (mode === 'sing') {
    const take = project.takes?.find(t => t.id === project.activeTake);
    if (take) return {score: planTake(take, lexicon).score, warnings: []};
    const plan = planSong(project.song.notes, project.song.lyrics, lexicon, {bpm: project.song.bpm, voice: project.voice, style: project.song.style, directions: project.song.directions});
    return {score: plan.score, warnings: plan.warnings, cues: plan.cues};
  }
  if (mode === 'beat') {
    const {notes, lyrics} = beatSong(project.beat);
    const plan = planSong(notes, lyrics, lexicon, {bpm: project.beat.bpm, voice: project.voice});
    return {score: plan.score, warnings: plan.warnings};
  }
  return {score: planSustain(project.shape, project.voice, project.sustain), warnings: []};
}

export function planTake(take: JamTake, lexicon: Lexicon) {
  return planShow([take.call, take.reply].map(part => ({...part, kind: 'sing' as const, pause: 0})), lexicon, {});
}

export function fullPatch(patch: Patch): Record<string, number> {
  const all = defaultPatch();
  for (const n of PARAM_NAMES) if (patch[n] !== undefined) all[n] = patch[n]!;
  return all;
}
