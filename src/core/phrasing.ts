/** Gesture targets for the human source. The planner owns timing and the mouth.
 * Work from the final vowels: adding a consonant, a rest or a held syllable
 * can change how long a singer actually has to sustain a note. */
import type {ScoreEvent} from './engine';
import {clampParam, type ParamName} from './params';
import {isVowel} from './phonemes';
import type {Segment} from './planner';

type Voice = Record<ParamName, number>;
const unit = (n: number) => Math.max(0, Math.min(1, n));
const amount = (v: Voice) => Math.sqrt(v.humanize);

function writer(events: ScoreEvent[]) {
  return (time: number, name: ParamName, value: number, tau: number) => {
    events.push([Math.max(0, time), name, clampParam(name, value), tau]);
  };
}

/** Split at actual gaps, including the final silence. No gap is necessary
 * at a word boundary, and a melisma is one continuous breath. */
function* phrases(segments: Segment[]) {
  let from = 0;
  for (let i = 0; i <= segments.length; i++) {
    if (i < segments.length && segments[i].symbol !== 'SIL') continue;
    if (i > from) {
      const vowels = segments.slice(from, i).filter(s => isVowel(s.symbol));
      if (vowels.length) yield {first: segments[from], last: segments[i - 1], vowels};
    }
    from = i + 1;
  }
}

/** Ease back through sibilants and terminal pressure releases. Keep their
 * closures and voicing intact. The model squares gain before its limiter. */
function balanceConsonants(events: ScoreEvent[], segments: Segment[], v: Voice) {
  const at = writer(events);
  const h = amount(v);
  if (!h) return;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i], gap = segments[i + 1];
    if (gap?.symbol === 'SIL' && !s.unreleased && ['T', 'D', 'P', 'K'].includes(s.symbol)) {
      const cut = s.symbol === 'T' || s.symbol === 'D' ? 0.51 : 0.37;
      at(Math.max(s.start, s.end - 0.042), 'gain', v.gain * (1 - cut * h), 9);
      at(s.end + Math.min(0.06, (gap.end - gap.start) / 2), 'gain', v.gain, 12);
    } else if (['S', 'Z', 'SH', 'CH'].includes(s.symbol)) {
      at(s.start - 0.016, 'gain', v.gain * (1 - 0.19 * h), 13);
      at(s.end - 0.013, 'gain', v.gain, 15);
    }
  }
}

/** Speech gets its own pitch contour. Reserve regular vibrato for singing.
 * Stress changes the firmness of the source as well as the lung pressure. */
export function speechPhrasing(segments: Segment[], v: Voice, expression: number) {
  const events: ScoreEvent[] = [];
  const at = writer(events);
  const h = amount(v);
  const pitch = (steps: number) => v.pitch * 2 ** (steps * expression / 12);
  at(0, 'vibratoDepth', 0, 0);
  for (const {first, last, vowels} of phrases(segments)) {
    const accents = vowels.filter(s => s.stress === 1);
    const opening = accents[0], focus = accents.at(-1);
    const question = last.boundary === 'question';
    at(first.start - 0.05, 'pitch', pitch(0.8), 12);
    at(first.start - 0.05, 'breath', v.breath + 0.17 * h, 20);
    at(first.start - 0.05, 'tenseness', v.tenseness - 0.14 * h, 20);
    at(first.start - 0.045, 'loudness', v.loudness, 17);
    for (const s of vowels) {
      const progress = (s.start - first.start) / Math.max(0.2, last.end - first.start);
      const final = s === vowels.at(-1);
      const duration = s.end - s.start;
      const weight = s === focus ? 1 : s === opening ? 0.85 : s.stress === 1 ? 0.52 : s.stress === 0 ? -0.45 : 0;
      // Prepare the last rise from below, and avoid a row of repeated peaks
      // on consecutive stressed monosyllables.
      const accent = 1.25 - 7.2 * progress + weight * 6.0 + (s === opening ? 1.6 : 0);
      const peak = question && final ? -1.5 : accent + (last.boundary === 'exclaim' ? 1.2 : 0);
      at(s.start - 0.046, 'pitch', pitch(peak), Math.min(39, duration * 255));
      at(s.start - 0.024, 'loudness', v.loudness + weight * 0.078 - 0.034 * progress, 26);
      at(s.start - 0.018, 'tenseness', v.tenseness + (weight * 0.16 - 0.065 - progress * 0.065) * h, 27);
      at(s.start - 0.018, 'breath', v.breath + (0.16 - 0.095 * weight) * h, 23);
      if (final) {
        const end = question ? 10.2 : last.boundary === 'comma' ? -0.6 : -10.4;
        at(s.start + duration * 0.29, 'pitch', pitch(end), Math.min(62, (last.end - s.start) * 200));
        at(s.start + duration * 0.46, 'loudness', v.loudness - 0.16 * h, 47);
        at(s.start + duration * 0.43, 'breath', v.breath + 0.32 * h, 49);
        at(s.start + duration * 0.43, 'tenseness', v.tenseness - 0.19 * h, 48);
      } else if (s.stress === 1 && duration > 0.11) {
        at(s.start + duration * 0.36, 'pitch', pitch(peak - 3.1), 37);
      }
    }
  }
  balanceConsonants(events, segments, v);
  return events;
}

/** Shared by live keys and scored singing. A short syllable has no vibrato
 * tail from the previous note. A sustained one gathers energy after its attack. */
export function singVowel(events: ScoreEvent[], v: Voice, s: Segment, final: boolean) {
  const at = writer(events);
  const h = amount(v);
  const duration = s.end - s.start;
  if (duration <= 0) return;
  const onset = s.start - Math.min(0.028, duration * 0.24);
  const high = unit(((s.sungMidi ?? 60) - 60) / 18);
  const held = unit((duration - 0.14) / 0.35);
  const level = v.loudness - (s.stress === 0 ? 0.075 : 0) - 0.049 * h;
  at(onset, 'vibratoDepth', 0, 16);
  // Blend towards a lighter register above the middle of the range. A
  // full head voice remains a head voice, even on a low transposed part.
  const mix = (0.035 + 0.36 * high ** 2) * h * (1 - v.register);
  at(onset, 'register', v.register + mix, 37);
  at(onset, 'loudness', level - 0.095 * held * h, 18);
  at(onset, 'breath', v.breath + (0.05 + 0.23 * held) * h, 21);
  at(onset, 'tenseness', v.tenseness + (0.04 - 0.16 * held) * h, 23);
  if (duration > 0.125) {
    at(s.start + 0.021, 'loudness', level + 0.064 * h, Math.min(65, duration * 155));
    at(s.start + 0.01, 'tenseness', v.tenseness + (0.12 - 0.065 * high) * h, Math.min(50, duration * 125));
    at(s.start + 0.02, 'breath', v.breath + 0.06 * h, Math.min(60, duration * 120));
  }
  if (duration < 0.28) return;
  const depth = v.vibratoDepth * (0.62 + held * (0.38 + 0.82 * h));
  const enter = Math.min(0.32, 0.28 * duration);
  at(s.start, 'vibratoRate', v.vibratoRate - 0.57 * h, 70);
  at(s.start + enter, 'vibratoDepth', depth, Math.min(136, duration * 155));
  at(s.start + Math.min(0.63, duration * 0.48), 'vibratoRate', v.vibratoRate + 0.32 * h, 125);
  if (duration > 0.85 && h > 0) {
    // Longer vowels warm up gradually. Leave the release and any
    // following consonants alone, even on a two-note melisma.
    const sustain = s.start + Math.min(0.7, duration * 0.43);
    at(sustain, 'breath', v.breath + 0.17 * h, 110);
    at(sustain, 'tenseness', v.tenseness - 0.08 * h, 105);
    at(sustain, 'loudness', level + 0.125 * h, 115);
  }
  if (s.held) return; // A live key has no known release time.
  const fade = Math.min(0.4, duration * 0.34);
  if (final) at(s.end - fade, 'register', v.register + mix + 0.15 * h, fade * 250);
  at(s.end - fade, 'loudness', level - (final ? 0.22 : 0.083) * h, fade * 235);
  at(s.end - fade, 'tenseness', v.tenseness - 0.19 * h, fade * 220);
  at(s.end - fade, 'breath', v.breath + (final ? 0.43 : 0.19) * h, fade * 240);
  if (final) at(s.end - fade * 0.48, 'vibratoDepth', depth * 0.25, fade * 125);
}

export function songPhrasing(events: ScoreEvent[], segments: Segment[], v: Voice) {
  // Beatbox scores use the same planner but have no pitched syllables.
  if (!segments.some(s => isVowel(s.symbol))) return;
  events.push([0, 'vibratoDepth', 0, 0]);
  for (const {vowels} of phrases(segments)) {
    for (const s of vowels) singVowel(events, v, s, s === vowels.at(-1));
  }
  balanceConsonants(events, segments, v);
}
