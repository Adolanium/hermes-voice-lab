import {Engine, renderInto, type Score} from '../core/engine';
import {SONG_LEAD} from '../core/planner';
import {alignTake, MAX_LAYERS, MAX_SECONDS, phase, wrapBeat, type Layer, type Stereo} from '../performance/loops';
import {engineModule} from './assets';

interface DeckState {
  layers: Layer[];
  removed?: {layer: Layer; index: number};
  playing: boolean;
  recording: 'idle' | 'armed' | 'recording' | 'rendering';
  message: string;
}
interface Bus {ctx: AudioContext; tap: AudioWorkletNode; output: AudioNode}
interface Player {source: AudioBufferSourceNode; gain: GainNode}

/** A deck belongs to one VoiceAudio session. Its PCM survives switching the
 * audio device off, but never goes into the project or conversation storage. */
export class LoopDeck {
  private bus?: Bus;
  private players = new Map<AudioBuffer, Player>();
  private state: DeckState = {layers: [], recording: 'idle', playing: false, message: ''};
  private listeners = new Set<() => void>();
  private origin = 0;
  private start = 0;
  private revision = 0;
  private name = '';

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  snapshot = () => this.state;
  private update(change: Partial<DeckState>) {
    this.state = {...this.state, ...change};
    this.listeners.forEach(fn => fn());
  }

  get sampleRate() { return this.state.layers[0]?.buffer.sampleRate ?? this.state.removed?.layer.buffer.sampleRate; }
  get elapsed() {
    if (!this.bus) return 0;
    const {ctx} = this.bus;
    return Math.max(0, ctx.currentTime - this.start / ctx.sampleRate);
  }
  get position() {
    if (!this.bus || !this.state.playing) return 0;
    const {ctx} = this.bus;
    const frame = Math.round(ctx.currentTime * ctx.sampleRate);
    return Math.max(0, frame - this.origin) % this.state.layers[0].buffer.length / ctx.sampleRate;
  }

  attach(ctx: AudioContext, tap: AudioWorkletNode, output: AudioNode) {
    this.bus = {ctx, tap, output};
    tap.port.onmessage = ({data}) => {
      if (data.id !== this.revision) return;
      if (data.type === 'start') {
        this.start = data.start;
        this.update({recording: 'recording'});
      } else if (data.type === 'take') {
        const {written, start, channels} = data;
        if (written < ctx.sampleRate * 0.08) {
          this.update({recording: 'idle', message: written ? 'Take too short. Try holding a note longer.' : ''});
          return;
        }
        const first = this.state.layers[0];
        const length = first?.buffer.length ?? written;
        const offset = first ? phase(start, this.origin, length) : 0;
        this.add(alignTake(channels, written, offset, length, ctx.sampleRate), this.name);
      }
    };
  }
  detach() {
    this.stop();
    if (this.bus) this.bus.tap.port.onmessage = null;
    this.bus = undefined;
  }

  arm(name: string) {
    if (!this.bus || this.state.recording !== 'idle' || this.state.layers.length >= MAX_LAYERS) return;
    if (this.state.layers.length && !this.state.playing) this.play();
    const {ctx, tap} = this.bus;
    const length = this.state.layers[0]?.buffer.length ?? Math.round(ctx.sampleRate * MAX_SECONDS);
    const channels: Stereo = [new Float32Array(length), new Float32Array(length)];
    this.name = name;
    tap.port.postMessage({type: 'arm', id: ++this.revision, channels}, channels.map(c => c.buffer));
    this.update({recording: 'armed', message: ''});
  }
  finish() {
    this.bus?.tap.port.postMessage({type: 'finish'});
  }
  cancel() {
    this.revision++;
    this.bus?.tap.port.postMessage({type: 'cancel'});
    this.update({recording: 'idle', message: ''});
  }

  /** Print the current sequencer pattern into a beat-length first layer. */
  async beat(score: Score, seconds: number, bpm: number) {
    if (!this.bus || this.state.layers.length || this.state.recording !== 'idle') return;
    const revision = ++this.revision;
    const rate = this.bus.ctx.sampleRate;
    this.update({recording: 'rendering', message: ''});
    try {
      const engine = new Engine(engineModule(), rate);
      engine.loadScore(score);
      engine.play(false);
      const frames = Math.ceil((score.length + 0.6) * rate);
      const out: Stereo = [new Float32Array(frames), new Float32Array(frames)];
      for (let at = 0; at < frames; at += 8192) {
        await new Promise(r => setTimeout(r, 0));
        if (revision !== this.revision) return;
        renderInto(engine, out[0], out[1], at, Math.min(frames, at + 8192));
      }
      this.add(wrapBeat(out, Math.round(SONG_LEAD * rate), Math.round(seconds * rate)), bpm + ' BPM');
    } catch (e) {
      if (revision === this.revision) this.update({recording: 'idle', message: (e as Error).message});
    }
  }

  private add(channels: Stereo, name: string) {
    const {ctx} = this.bus!;
    const buffer = ctx.createBuffer(2, channels[0].length, ctx.sampleRate);
    channels.forEach((c, i) => buffer.getChannelData(i).set(c));
    const layer = {buffer, name, volume: 1, muted: false};
    this.update({layers: [...this.state.layers, layer], recording: 'idle', removed: undefined});
    if (this.state.playing) this.launch(layer);
    else this.play();
  }

  private launch(layer: Layer) {
    const {ctx, output} = this.bus!;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = layer.buffer;
    source.loop = true;
    gain.gain.value = layer.muted ? 0 : layer.volume;
    source.connect(gain).connect(output);
    // Keep every return aligned to the first downbeat, even if the UI was
    // busy when a completed recording arrived from the worklet.
    const frame = Math.max(this.origin, Math.ceil((ctx.currentTime + 0.01) * ctx.sampleRate));
    source.start(frame / ctx.sampleRate, phase(frame, this.origin, layer.buffer.length) / ctx.sampleRate);
    this.players.set(layer.buffer, {source, gain});
  }
  play() {
    if (!this.bus || !this.state.layers.length || this.state.playing) return;
    const {ctx} = this.bus;
    this.origin = Math.ceil((ctx.currentTime + 0.02) * ctx.sampleRate);
    this.state.layers.forEach(layer => this.launch(layer));
    this.update({playing: true, message: ''});
  }
  private silence(buffer: AudioBuffer) {
    const player = this.players.get(buffer);
    if (!player) return;
    player.source.stop();
    player.source.disconnect();
    player.gain.disconnect();
    this.players.delete(buffer);
  }
  stop() {
    this.cancel();
    this.state.layers.forEach(layer => this.silence(layer.buffer));
    this.update({playing: false});
  }
  adjust(layer: Layer, change: Partial<Pick<Layer, 'volume' | 'muted'>>) {
    const next = {...layer, ...change};
    const player = this.players.get(layer.buffer);
    if (player) player.gain.gain.setTargetAtTime(next.muted ? 0 : next.volume, player.gain.context.currentTime, 0.008);
    this.update({layers: this.state.layers.map(l => l === layer ? next : l)});
  }
  remove(layer: Layer) {
    if (this.state.recording !== 'idle') return;
    const index = this.state.layers.indexOf(layer);
    if (index < 0) return;
    this.silence(layer.buffer);
    const layers = this.state.layers.filter(l => l !== layer);
    this.update({layers, removed: {layer, index}, playing: this.state.playing && !!layers.length, message: ''});
  }
  undoRemove() {
    const {removed, playing, recording} = this.state;
    if (!removed || recording !== 'idle') return;
    const layers = [...this.state.layers];
    layers.splice(removed.index, 0, removed.layer);
    if (playing) this.launch(removed.layer);
    this.update({layers, removed: undefined, message: ''});
  }
}
