import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {gunzipSync} from 'node:zlib';
import {duetNotes, mixDuet} from '../src/core/duet';
import {Engine, STATE, type Score} from '../src/core/engine';
import {readMelody} from '../src/core/ensemble';
import {PARAM_ID, type ParamName} from '../src/core/params';
import {planLiveOn, planSong, planSpeech} from '../src/core/planner';
import {SIGNATURE, VOICE_PRESETS} from '../src/core/presets';
import {duetScore, projectScore, STARS_SONG, validateProject} from '../src/core/project';
import {decodeLexicon} from '../src/core/text';

const lexicon = decodeLexicon(gunzipSync(readFileSync('assets/lexicon.txt.gz')).toString());
const wasm = new WebAssembly.Module(readFileSync('plugin/runtime/voice_lab_engine.wasm'));

function lane({events}: Score, param: ParamName) {
  const points: {time: number; value: number}[] = [];
  for (let i = 0; i < events.length; i += 4) {
    if (events[i + 1] === PARAM_ID[param]) points.push({time: events[i], value: events[i + 2]});
  }
  return points;
}

test('speech has stress and boundary contours without a sung vibrato', () => {
  const speak = (text: string, expression = 0.6) => planSpeech(text, lexicon, {voice: SIGNATURE, expression}).score;
  const rise = speak('Can you hear the rain?');
  const fall = speak('Can you hear the rain.');
  assert.ok(lane(rise, 'pitch').at(-1)!.value > SIGNATURE.pitch!);
  assert.ok(lane(fall, 'pitch').at(-1)!.value < SIGNATURE.pitch!);
  assert.equal(lane(rise, 'vibratoDepth').at(-1)!.value, 0);
  assert.ok(lane(rise, 'tenseness').length > 3 && lane(rise, 'breath').length > 3);
  assert.ok(lane(speak('Really?', 0), 'pitch').every(p => p.value === SIGNATURE.pitch));
});

test('vibrato waits for the vowel, carries over a tie and stops before a short syllable', () => {
  const p = planSong(readMelody('D4:1 A4:1 C4:0.25'), 'hand - me', lexicon, {bpm: 120, voice: SIGNATURE});
  const [hand, me] = p.cues;
  const depth = lane(p.score, 'vibratoDepth').filter(p => p.time > 0);
  assert.ok(depth.some(p => p.time > hand.vowel && p.time < hand.vowel + 0.5 && p.value > 0));
  assert.ok(!depth.some(p => p.time > hand.vowel && p.time < hand.vowel + 0.8 && !p.value));
  assert.equal(depth.at(-1)!.value, 0);
  assert.ok(depth.at(-1)!.time <= me.vowel);
  const d = p.segments.find(s => s.symbol === 'D')!;
  assert.equal(hand.end, d.end);
  assert.ok(hand.end <= me.start + 1e-6);
  const final = planSong(readMelody('D4:1 A4:1'), 'hand -', lexicon, {bpm: 120});
  assert.equal(final.cues[0].end, final.segments.at(-2)!.end);
  assert.equal(final.segments.at(-1)!.start, final.cues[0].end);
});

test('live and scored singing lighten the high register while respecting straight-tone settings', () => {
  const sung = (midi: number, voice = SIGNATURE) => planSong([{midi, length: 3, start: 0}], '[IY1]', lexicon, {voice, bpm: 90}).score;
  const live = (voice = SIGNATURE) => planLiveOn([{symbol: 'IY', stress: 1}], 77, voice);
  const jaw = (s: Score) => Math.max(...lane(s, 'jaw').filter(p => p.time > 0).map(p => p.value));
  assert.ok(jaw(sung(77)) > jaw(sung(55)));
  const still = {...SIGNATURE, humanize: 0, vibratoDepth: 0};
  for (const score of [live(still), sung(77, still)]) {
    assert.ok(lane(score, 'vibratoDepth').every(p => p.value === 0));
    assert.ok(lane(score, 'register').every(p => p.value === 0));
    assert.ok(lane(score, 'breath').every(p => Math.abs(p.value - still.breath!) < 1e-5));
  }
  for (const score of [live(), sung(77)]) {
    assert.ok(lane(score, 'register').some(p => p.value > 0.1));
    assert.ok(lane(score, 'vibratoDepth').some(p => p.time > 0.25 && p.value > 0));
    assert.ok(score.events.every(Number.isFinite));
  }
  assert.ok(lane(live(), 'gate').every(p => p.value === 1), 'live notes wait for key up');
});

test('slow drift is seed-repeatable, bounded in cents and absent at zero Humanize', () => {
  const sweep = (humanize: number) => {
    const engine = new Engine(wasm, 48000, 42);
    engine.jumpAll({humanize, vibratoDepth: 0, pitch: 220, gate: 1});
    return Array.from({length: 250}, () => {
      engine.render(480);
      return 1200 * Math.log2(engine.state()[STATE.f0] / 220);
    });
  };
  const moving = sweep(0.6);
  assert.deepEqual(moving, sweep(0.6));
  assert.ok(Math.max(...moving) - Math.min(...moving) > 4);
  assert.ok(moving.every(c => Math.abs(c) <= 12.61));
  assert.ok(sweep(0).every(c => Math.abs(c) < 0.001));
});

test('double track follows the customized lead in a separate take without editing the score', () => {
  const document = readFileSync('docs/media/till-the-stars-fade.voicelab.json', 'utf8');
  const project = validateProject(JSON.parse(document));
  assert.deepEqual(project.song, STARS_SONG);
  assert.deepEqual(project.voice, VOICE_PRESETS.find(p => p.id === 'lyric')!.voice);
  const backend = execFileSync('python3', ['-c', 'import json, sys; sys.path.insert(0, "plugin"); from voice_backend import validate_project; print(json.dumps(validate_project(json.load(sys.stdin))))'], {input: document});
  assert.deepEqual(validateProject(JSON.parse(backend.toString())), project);
  project.voice.tractLength = 15.28;
  const before = structuredClone(project);
  const first = projectScore(project, lexicon).score;
  const {score, voice} = duetScore(project, lexicon)!;
  assert.deepEqual(duetNotes(project.song.notes, project.song.duet), project.song.notes);
  assert.deepEqual(before, project);
  assert.equal(voice.tractLength, project.voice.tractLength);
  assert.notEqual(voice.vibratoRate, project.voice.vibratoRate);
  assert.equal(score.length, first.length);
  assert.equal(score.events.length, first.events.length);
  for (let i = 0; i < score.events.length; i += 4) {
    const t = score.events[i], original = first.events[i];
    if (i) assert.ok(t >= score.events[i - 4]);
    assert.ok(t <= score.length);
    assert.ok(original === 0 ? t === 0 : t - original > 0.009 && t - original < 0.023);
  }
  const pitches = lane(first, 'pitch');
  assert.ok(lane(score, 'pitch').every(({value}, i) => {
    const cents = 1200 * Math.log2(value / pitches[i].value);
    return cents < -1 && cents > -9;
  }));
});

test('duets spread the voices, retain both tails and leave peak headroom', () => {
  const a = Float32Array.of(0.8, 0, 0.8), b = Float32Array.of(0, 0.8, 0.8, 0.8);
  const [l, r] = mixDuet([a, a], [b, b]);
  assert.ok(l[0] > r[0] && r[1] > l[1]);
  assert.ok(l[2] < 1 && r[2] < 1 && l[2] === r[2]);
  assert.equal(r[3], r[1]);
  assert.equal(mixDuet([b, b], [a, a])[0][3], l[0]);
});

test('the CLI folds both sides into a mono export and reports the whole mix', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hvl-double-'));
  try {
    const render = (channels: number) => {
      const path = join(dir, channels + '.wav');
      const result = execFileSync(process.execPath, ['plugin/runtime/render.mjs', '--project', 'docs/media/till-the-stars-fade.voicelab.json',
        '--output', path, '--channels', String(channels), '--rate', '8000']);
      return {pcm: readFileSync(path).subarray(44), stats: JSON.parse(result.toString())};
    };
    const stereo = render(2), mono = render(1);
    assert.equal(stereo.pcm.length, mono.pcm.length * 2);
    let peak = 0;
    for (let i = 0; i < mono.pcm.length; i += 2) {
      const l = stereo.pcm.readInt16LE(2 * i), r = stereo.pcm.readInt16LE(2 * i + 2);
      peak = Math.max(peak, Math.abs(l), Math.abs(r));
      assert.ok(Math.abs(mono.pcm.readInt16LE(i) - (l + r) / 2) <= 1);
    }
    assert.ok(Math.abs(stereo.stats.peak - peak / 32767) < 0.0001);
    assert.equal(stereo.stats.resets, 0);
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});

test('a dense song keeps its final note and gate release after the engine grows', () => {
  const engine = new Engine(wasm, 8000);
  const p = validateProject({mode: 'sing', song: {bpm: 210, lyrics: 'six '.repeat(2000),
    notes: Array.from({length: 2000}, (_, i) => ({midi: i === 1999 ? 69 : 60, start: i / 2, length: 0.5}))}});
  const score = projectScore(p, lexicon).score;
  assert.ok(score.events.length / 4 > engine.scoreCapacity);
  // Compress only the test timeline to execute the entire queue in one block.
  for (let i = 0; i < score.events.length; i += 4) score.events[i] *= 0.001;
  assert.equal(engine.loadScore(score), score.events.length / 4);
  engine.play();
  engine.render(4096);
  const state = engine.params();
  assert.ok(Math.abs(state[PARAM_ID.pitch] - 440) < 1);
  assert.ok(state[PARAM_ID.gate] < 0.01);
  assert.throws(() => engine.loadScore({length: 1, events: new Float32Array(4 * 262145)}), /Too many gestures/);
});
