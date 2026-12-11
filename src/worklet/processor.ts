/**
 * AudioWorklet processor: owns one engine instance on the audio thread.
 * Only renders and applies messages; no planning, I/O or drawing here.
 */
import {Capture, type Stereo} from '../performance/loops';
import {Engine, type Score} from '../core/engine';
import type {ParamName, Patch} from '../core/params';

declare const sampleRate: number;
declare const currentTime: number;
declare function registerProcessor(name: string, ctor: unknown): void;
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
  constructor(options?: unknown);
}

type Message =
  | {type: 'set'; name: ParamName; value: number; tau?: number}
  | {type: 'patch'; patch: Patch; tau?: number}
  | {type: 'jump'; patch: Patch}
  | {type: 'score'; events: Float32Array; length: number; loop?: boolean; mix?: readonly [number, number]}
  | {type: 'stop'}
  | {type: 'silence'}
  | {type: 'dispose'};

class VoiceProcessor extends AudioWorkletProcessor {
  private engine: Engine;
  private alive = true;
  private mix?: readonly [number, number];
  private frames = 0;
  private sent = 0;
  private readonly every: number;

  constructor(options: {processorOptions: {wasm: ArrayBuffer; seed: number; patch: Patch; telemetryHz?: number}}) {
    super();
    const o = options.processorOptions;
    this.engine = new Engine(new WebAssembly.Module(o.wasm), sampleRate, o.seed);
    this.engine.jumpAll(o.patch ?? {});
    this.every = Math.round(sampleRate / (o.telemetryHz ?? 45));
    this.port.onmessage = ({data}: MessageEvent<Message>) => {
      try {
        this.handle(data);
      } catch (error) {
        this.port.postMessage({type: 'error', message: (error as Error).message});
      }
    };
    this.port.postMessage({type: 'ready', sampleRate});
  }

  private handle(m: Message) {
    switch (m.type) {
      case 'set':
        this.engine.set(m.name, m.value, m.tau ?? -1);
        break;
      case 'patch':
        this.engine.apply(m.patch, m.tau ?? -1);
        break;
      case 'jump':
        this.engine.jumpAll(m.patch);
        break;
      case 'score': {
        const score: Score = {events: m.events, length: m.length};
        this.engine.loadScore(score);
        this.mix = m.mix;
        this.engine.play(!!m.loop);
        break;
      }
      case 'stop':
        this.mix = undefined;
        this.engine.stop();
        break;
      case 'silence':
        this.mix = undefined;
        this.engine.stop();
        this.engine.set('gate', 0, 15);
        break;
      case 'dispose':
        this.mix = undefined;
        this.engine.stop();
        this.alive = false;
        this.port.onmessage = null;
        break;
    }
  }

  process(_inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    const out = outputs[0];
    if (!this.alive || !out || !out[0]) return this.alive;
    const n = out[0].length;
    const [l, r] = this.engine.render(n);
    if (this.mix && out[1]) {
      for (let i = 0; i < n; i++) {
        out[0][i] = l[i] * this.mix[0];
        out[1][i] = r[i] * this.mix[1];
      }
    } else {
      out[0].set(l);
      if (out[1]) out[1].set(r);
    }
    this.frames += n;
    if (this.frames - this.sent >= this.every) {
      this.sent = this.frames;
      const state = this.engine.state();
      const glottal = (this.frames / this.every) % 6 < 1 ? this.engine.glottalShape(96) : undefined;
      this.port.postMessage({type: 'telemetry', params: this.engine.params(), areas: this.engine.areas(), energy: this.engine.energy(), state, glottal, time: currentTime});
    }
    return true;
  }
}

registerProcessor('hermes-voice-lab', VoiceProcessor);

// Pass the combined instruments through unchanged. The main thread supplies
// bounded scratch buffers and receives them back by transfer, never by copy.
declare const currentFrame: number;
class CaptureProcessor extends AudioWorkletProcessor {
  private take: Capture | null = null;
  private id = 0;
  constructor() {
    super();
    this.port.onmessage = ({data}) => {
      if (data.type === 'arm') {
        this.id = data.id;
        this.take = new Capture(data.channels as Stereo);
      } else if (data.type === 'finish') this.finish();
      else this.take = null;
    };
  }
  private finish() {
    if (!this.take) return;
    const {start, written, channels} = this.take;
    this.take = null;
    this.port.postMessage({type: 'take', id: this.id, start, written, channels}, channels.map(c => c.buffer));
  }
  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    const [left, right = left] = inputs[0];
    if (!left) return true;
    outputs[0][0].set(left);
    outputs[0][1].set(right);
    if (this.take) {
      const armed = this.take.start < 0;
      const full = this.take.push(left, right, currentFrame);
      if (armed && this.take.start >= 0) this.port.postMessage({type: 'start', id: this.id, start: this.take.start});
      if (full) this.finish();
    }
    return true;
  }
}
registerProcessor('hermes-voice-capture', CaptureProcessor);
