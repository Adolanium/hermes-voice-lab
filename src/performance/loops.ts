/** A take contains the instrument bus only. The return from the deck never
 * enters the recorder. All positions are integer frames on the audio clock. */
import {encodeWav} from '../core/wav';

export const MAX_LAYERS = 4;
export const MAX_SECONDS = 30;
export type Stereo = [Float32Array, Float32Array];

export class Capture {
  start = -1;
  written = 0;
  constructor(readonly channels: Stereo) {}

  /** Wait through silence, then capture up to one cycle, even when its last
   * sample falls in the middle of a render quantum. No allocations here. */
  push(left: Float32Array, right: Float32Array, frame: number) {
    let i = 0;
    if (this.start < 0) {
      while (i < left.length && Math.max(Math.abs(left[i]), Math.abs(right[i])) < 0.0005) i++;
      if (i === left.length) return false;
      this.start = frame + i;
    }
    const [l, r] = this.channels;
    for (; i < left.length && this.written < l.length; i++, this.written++) {
      l[this.written] = left[i];
      r[this.written] = right[i];
    }
    return this.written === l.length;
  }
}

export function phase(frame: number, origin: number, length: number) {
  return ((frame - origin) % length + length) % length;
}

/** Place the new material at the phase where it was played. A short punch
 * leaves the rest silent. Soften only the splice, not the bar line. */
export function alignTake(input: Stereo, written: number, offset: number, length: number, rate: number): Stereo {
  const out: Stereo = [new Float32Array(length), new Float32Array(length)];
  const edge = Math.min(Math.floor(written / 2), Math.round(rate * 0.003));
  for (let i = 0; i < written; i++) {
    const gain = Math.min(i, written - 1 - i, edge) / Math.max(1, edge);
    const at = (i + offset) % length;
    out[0][at] = input[0][i] * gain;
    out[1][at] = input[1][i] * gain;
  }
  return out;
}

/** Rendered beatboxes have a lead-in for consonants and a reverb tail.
 * Wrap both around the downbeat instead of cutting off the last hit. */
export function wrapBeat(input: Stereo, downbeat: number, length: number): Stereo {
  const out: Stereo = [new Float32Array(length), new Float32Array(length)];
  for (let i = 0; i < input[0].length; i++) {
    const at = phase(i, downbeat, length);
    out[0][at] += input[0][i];
    out[1][at] += input[1][i];
  }
  return out;
}

export interface Layer {
  buffer: AudioBuffer;
  name: string;
  muted: boolean;
  volume: number;
}

export function mixLoop(layers: Layer[]) {
  const {length, sampleRate} = layers[0].buffer;
  const out: Stereo = [new Float32Array(length), new Float32Array(length)];
  for (const {muted, buffer, volume} of layers) {
    if (muted) continue;
    for (let c = 0; c < 2; c++) {
      const channel = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) out[c][i] += channel[i] * volume;
    }
  }
  // Preserve the mix balance and leave quiet performances at their played level.
  let peak = 1;
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(out[0][i]), Math.abs(out[1][i]));
  if (peak > 1) for (const channel of out) for (let i = 0; i < length; i++) channel[i] /= peak;
  return encodeWav(out, sampleRate);
}
