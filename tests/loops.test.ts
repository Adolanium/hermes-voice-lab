import test from 'node:test';
import assert from 'node:assert/strict';
import {alignTake, Capture, mixLoop, phase, wrapBeat, type Layer, type Stereo} from '../src/performance/loops';

const stereo = (n: number): Stereo => [new Float32Array(n), new Float32Array(n)];

test('capture arms on either channel, ignores the noise floor and stops within a quantum', () => {
  const take = new Capture(stereo(131));
  const [l, r] = stereo(128);
  l.fill(0.0001);
  assert.equal(take.push(l, r, 256), false);
  assert.equal(take.start, -1);
  r[124] = -0.5;
  assert.equal(take.push(l, r, 384), false);
  assert.equal(take.start, 508);
  assert.equal(take.written, 4);
  l.fill(1);
  r.fill(0);
  l[127] = 2;
  assert.equal(take.push(l, r, 512), true);
  assert.equal(take.written, 131);
  assert.equal(take.channels[1][0], -0.5);
  assert.equal(take.channels[0][130], 1);
  assert.equal(take.channels[1][130], 0);
});

test('overdubs rotate around the downbeat, leaving silence after early finish', () => {
  assert.equal(phase(110, 112, 12), 10);
  assert.equal(phase(158, 112, 12), 10);
  const take = stereo(12);
  take[0].fill(1);
  take[1].fill(-0.5);
  const [l, r] = alignTake(take, 8, 10, 12, 1000);
  assert.deepEqual([...l], [...Float32Array.of(2/3, 1, 1, 2/3, 1/3, 0, 0, 0, 0, 0, 0, 1/3)]);
  assert.equal(r[2], -0.5);
  assert.equal(r[6], 0);
  assert.equal(take[0][0], 1);
});

test('a beat folds its pickup and the tail of its last hit into the same cycle', () => {
  const out = wrapBeat([Float32Array.of(1, 2, 3, 4, 5, 6, 7), Float32Array.of(0, 1, 0, 2, 0, 4, 0)], 1, 4);
  assert.deepEqual([...out[0]], [8, 10, 4, 6]);
  assert.deepEqual([...out[1]], [5, 0, 2, 0]);
});

function layer(volume: number, muted = false): Layer {
  const samples = [Float32Array.of(1, 0.25), Float32Array.of(-0.5, 0)];
  return {name: 'layer', muted, volume, buffer: {
    length: 2, sampleRate: 44100, getChannelData: (i: number) => samples[i],
  } as AudioBuffer};
}

test('WAV mix respects mute and gain, attenuating peaks equally across both channels', () => {
  const mix = (layers: Layer[]) => {
    const view = new DataView(mixLoop(layers).buffer);
    assert.equal(view.getUint32(24, true), 44100);
    assert.equal(view.getUint16(22, true), 2);
    assert.equal(view.getUint32(40, true), 8);
    return [44, 46, 48, 50].map(i => view.getInt16(i, true));
  };
  assert.deepEqual(mix([layer(0.5), layer(1, true)]), [16384, -8192, 4096, 0]);
  assert.deepEqual(mix([layer(1), layer(1)]), [32767, -16383, 8192, 0]);
});
