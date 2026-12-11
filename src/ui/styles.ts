/** Scoped styles. Surface colours follow Hermes theme tokens. */
export const CSS = `
.hvl-root {
  --hvl-fg: var(--ui-text-primary, #16151a);
  --hvl-fg2: var(--ui-text-secondary, #45434d);
  --hvl-fg3: var(--ui-text-tertiary, #75727e);
  --hvl-fg4: var(--ui-text-quaternary, #a19ea8);
  --hvl-line: var(--ui-stroke-secondary, #dedad1);
  --hvl-line2: var(--ui-stroke-tertiary, #ebe8e0);
  --hvl-accent: var(--ui-accent, #5b5bd6);
  --hvl-bg: var(--ui-bg-editor, transparent);
  --hvl-card: var(--ui-bg-elevated, #fff);
  --hvl-soft: color-mix(in srgb, var(--hvl-fg) 2.5%, var(--hvl-card));
  --hvl-ink: var(--ui-text-primary, #16151a);
  --hvl-skin: var(--ui-bg-elevated, #fff);
  --hvl-paper: color-mix(in oklab, var(--hvl-accent) 5%, var(--ui-bg-elevated, #fff));
  --hvl-flesh: color-mix(in oklab, var(--hvl-accent) 40%, var(--ui-bg-elevated, #fff));
  --hvl-cavity: color-mix(in oklab, var(--hvl-accent) 15%, var(--ui-bg-elevated, #fff));
  --hvl-bone: color-mix(in oklab, var(--ui-text-primary, #16151a) 38%, var(--ui-bg-elevated, #fff));
  --hvl-air: var(--hvl-accent);
  --hvl-warm: var(--ui-orange, #d9772b);
  --hvl-good: var(--ui-green, #2f9e6e);
  --hvl-bad: var(--ui-red, #d64545);
  --hvl-mono: var(--font-mono, ui-monospace, "SF Mono", Menlo, monospace);
  --hvl-sans: var(--font-sans, ui-sans-serif, system-ui, sans-serif);
  --hvl-radius: 14px;
  font-size: 14px;
  font-family: var(--hvl-sans);
  color: var(--hvl-fg);
  height: 100%;
  overflow: auto;
  container-type: inline-size;
  -webkit-font-smoothing: antialiased;
}
.hvl-root *, .hvl-root *::before, .hvl-root *::after { box-sizing: border-box; }
.hvl-root :where(button) { font: inherit; color: inherit; }
.hvl-root :where(button, input, select, summary, [tabindex]):focus-visible { outline: 2px solid var(--hvl-accent); outline-offset: 2px; }
.hvl-shell { --gap: 16px; max-width: 1480px; margin: 0 auto; padding: 0 clamp(16px,2.2cqw,34px) 18px; display: flex; flex-direction: column; gap: var(--gap); }
.hvl-shell h2, .hvl-keys-title, .hvl-disclosure.hvl-analysis summary { display: flex; align-items: center; gap: 9px; margin: 0; color: var(--hvl-fg); font: 650 15px/1.2 var(--hvl-sans); letter-spacing: -.025em; }
.hvl-shell h2 svg, .hvl-keys-title svg, .hvl-analysis summary svg { width: 18px; height: 18px; }
.hvl-shell footer { padding: 12px 0 0; border-top: 1px solid var(--hvl-line); }
.hvl-note { font: 400 12px/1.45 var(--hvl-sans); color: var(--hvl-fg3); }
.hvl-kicker { font: 600 10.5px/1.3 var(--hvl-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--hvl-fg3); }

/* Project, monitor and export */
.hvl-top, .hvl-brand, .hvl-project, .hvl-actions, .hvl-monitor, .hvl-monitor label { display: flex; align-items: center; }
.hvl-top { gap: 18px; min-height: 54px; padding-top: var(--gap); }
.hvl-brand { gap: 10px; flex: none; }
.hvl-mark { width: 37px; height: 37px; flex: none; color: var(--hvl-accent); }
.hvl-brand h1 { margin: 0; font: 730 24px/1.1 var(--hvl-sans); letter-spacing: -.055em; }
.hvl-project { padding-left: 16px; border-left: 1px solid var(--hvl-line); margin-right: auto; min-width: 0; }
.hvl-project input { all: unset; min-width: 0; width: clamp(112px, 11cqw, 180px); font-size: 14px; color: var(--hvl-fg2); border-bottom: 1px dashed transparent; padding: 5px 0; }
.hvl-project input:hover, .hvl-project input:focus { border-bottom-color: var(--hvl-fg4); color: var(--hvl-fg); }
.hvl-actions { gap: 9px; }
.hvl-monitor { gap: 5px; }
.hvl-meter { width: 84px; height: 16px; flex: none; }
.hvl-monitor .hvl-btn { font-weight: 500; }
.hvl-monitor label { padding-inline: 8px; }
.hvl-monitor label .hvl-range::-webkit-slider-thumb { width: 12px; height: 12px; margin-top: -4px; }
.hvl-monitor label .hvl-range::-webkit-slider-runnable-track { height: 4px; }
.hvl-monitor label { gap: 7px; color: var(--hvl-fg2); }
.hvl-monitor label svg { width: 18px; height: 18px; }
.hvl-monitor label input { width: 82px; }
.hvl-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hvl-fg4); }
.hvl-dot.is-running { background: var(--hvl-good); box-shadow: 0 0 0 3px color-mix(in oklab, var(--hvl-good) 16%, transparent); }
.hvl-dot.is-starting { background: var(--hvl-warm); }
.hvl-dot.is-error { background: var(--hvl-bad); }
.hvl-btn { appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 34px; padding: 0 12px; border-radius: 7px;
  border: 1px solid var(--hvl-line); background: var(--hvl-card); font: 530 13px/1.1 var(--hvl-sans); cursor: pointer; white-space: nowrap;
  box-shadow: 0 1px 2px #14131009; transition: background .12s, border-color .12s, transform .06s; }
.hvl-btn:hover:not(:disabled) { border-color: color-mix(in oklab, var(--hvl-fg) 25%, var(--hvl-line)); }
.hvl-btn:active:not(:disabled) { transform: translateY(1px); }
.hvl-root button:disabled { opacity: .47; cursor: default; }
.hvl-btn.is-primary { background: var(--hvl-accent); border-color: var(--hvl-accent); color: var(--ui-bg-elevated, #fff); }
.hvl-btn.is-primary:hover:not(:disabled) { background: color-mix(in oklab, var(--hvl-accent) 90%, #000); }
.hvl-btn.is-on { border-color: var(--hvl-accent); color: var(--hvl-accent); background: color-mix(in oklab, var(--hvl-accent) 8%, transparent); }
.hvl-btn.is-ghost { background: transparent; border-color: transparent; color: var(--hvl-fg2); padding: 0 8px; box-shadow: none; }
.hvl-btn.is-ghost:hover:not(:disabled) { background: var(--hvl-line2); border-color: transparent; color: var(--hvl-fg); }
.hvl-btn svg { width: 16px; height: 16px; flex: none; }
.hvl-actions .hvl-btn { height: 37px; }
.hvl-actions .hvl-btn:not(.is-ghost) { padding-inline: 15px; }
.hvl-project .hvl-btn svg, .hvl-actions .hvl-btn svg { width: 17px; height: 17px; }
.hvl-select { height: 32px; border-radius: 7px; border: 1px solid var(--hvl-line); background: var(--hvl-card); color: inherit; font: 550 13px var(--hvl-sans); padding: 0 8px; max-width: 200px; }

/* Live instrument */
.hvl-main { --height: clamp(490px, 59vh, 610px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(465px, 1.04fr); gap: var(--gap); }
.hvl-card { border: 1px solid var(--hvl-line); border-radius: var(--hvl-radius); background: var(--hvl-card); position: relative; min-width: 0; box-shadow: 0 2px 3px #26231106; }
.hvl-stage { display: flex; flex-direction: column; overflow: hidden; min-height: var(--height); isolation: isolate;
  background: radial-gradient(circle, color-mix(in srgb, var(--hvl-fg) 10%, transparent) .7px, transparent .95px) 0 0 / 13px 13px,
              color-mix(in srgb, var(--hvl-bg) 37%, var(--hvl-card)); }
.hvl-stage-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 4px; gap: 6px; z-index: 1; }
.hvl-view-options { display: flex; align-items: center; gap: 15px; }
.hvl-portrait-wrap { flex: 1; min-height: 0; position: relative; overflow: hidden; }
.hvl-portrait { width: 100%; height: 100%; min-height: 0; user-select: none; display: block; }
.hvl-portrait-wrap .hvl-portrait { position: absolute; width: 86%; height: 96%; left: 10%; bottom: 0; }
.hvl-now { position: absolute; top: 7%; left: 22px; max-width: 23%; pointer-events: none; }
.hvl-now-symbol { font: 500 clamp(52px,5.2cqw,82px)/1 var(--hvl-sans); letter-spacing: -.05em; min-height: 1em; color: var(--hvl-accent); }
.hvl-now.is-stop .hvl-now-symbol, .hvl-now.is-fricative .hvl-now-symbol { color: var(--hvl-warm); }
.hvl-now.is-nasal .hvl-now-symbol { color: var(--ui-purple, #9952b8); }
.hvl-now.is-silent .hvl-now-symbol { color: var(--hvl-fg4); }
.hvl-now-label { font-size: 13px; color: var(--hvl-fg2); margin: 6px 0 25px; line-height: 1.4; }
.hvl-pitch { font: 600 16px/1.4 var(--hvl-mono); }
.hvl-pitch small { font-size: 11px; font-weight: 500; color: var(--hvl-fg3); white-space: nowrap; }
.hvl-trace { color: var(--hvl-accent); width: min(9cqw, 140px); display: block; margin-top: 6px; }
.hvl-demo, .hvl-model-switch { position: absolute; bottom: 18px; border-radius: 22px; height: 38px; border: 0; padding: 0 17px; background: var(--hvl-fg); color: var(--hvl-card); }
.hvl-demo { left: 20px; }
.hvl-model-switch { right: 20px; color: var(--hvl-fg); background: var(--hvl-card); border: 1px solid var(--hvl-line); }
.hvl-demo:hover { background: var(--hvl-accent); }
.hvl-model { position: absolute; inset: 4px 0 0; color: #fdfbf1; background: radial-gradient(ellipse at center,#333739,#16181b); }
.hvl-model canvas { position: absolute; top: 9%; height: calc(91% - 82px); width: 100%; cursor: grab; touch-action: none; }
.hvl-model canvas:active { cursor: grabbing; }
.hvl-model canvas:focus-visible { outline-offset: -2px; }
.hvl-model-info { display: flex; align-items: center; gap: 11px; position: absolute; top: 15px; left: 18px; font-size: 11px; color: #bebebf; }
.hvl-model-info span { display: inline-flex; align-items: center; gap: 5px; color: #f7f6ed; }
.hvl-model-info span::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #ff7841; }
.hvl-model-info span + span::before { background: #62dbcf; }
.hvl-model .hvl-btn { position: absolute; right: 14px; top: 7px; height: 27px; font-size: 11px; color: #fdfbf1; background: #303134; border-color: #545559; z-index: 1; }
.hvl-model label { position: absolute; left: 18px; right: 18px; bottom: 65px; display: flex; align-items: center; gap: 10px; font-size: 12px; }
.hvl-model input { min-width: 0; width: 100%; accent-color: #ff805c; }
.hvl-model output { font: 11px var(--hvl-mono); white-space: nowrap; }
.hvl-model + .hvl-demo { border: 1px solid #88898a; }
.hvl-orbit-hint { position: absolute; bottom: 30px; width: 100%; text-align: center; font-size: 12px; color: #cececb; }
.hvl-readouts { display: flex; align-items: center; justify-content: space-around; border-top: 1px solid var(--hvl-line); margin: 0; padding: 14px 2px; background: var(--hvl-card); }
.hvl-readouts div { padding: 0 6px; flex: 1; text-align: center; }
.hvl-readouts div:first-child { flex: 1.4; }
.hvl-readouts div + div { border-left: 1px solid var(--hvl-line); }
.hvl-readouts dt { color: var(--hvl-fg3); font: 500 11.5px/1.3 var(--hvl-sans); }
.hvl-readouts dd { margin: 4px 0 0; font: 500 13px/1.35 var(--hvl-mono); white-space: nowrap; }
.hvl-readouts small { font-weight: 400; color: var(--hvl-fg3); }



.hvl-portrait {
  /* The portrait is a printed illustration: her true colours in every theme. */
  --hvl-ink: #18171c; --hvl-skin: #fbfaf6;
  --hvl-paper: color-mix(in oklab, var(--hvl-accent) 6%, #fbfaf6);
  --hvl-flesh: color-mix(in oklab, var(--hvl-accent) 40%, #fbfaf6);
  --hvl-cavity: color-mix(in oklab, var(--hvl-accent) 15%, #fbfaf6);
  --hvl-bone: #8b8895; --hvl-fg2: #45434d; --hvl-fg3: #75727e;
}
.hvl-portrait-disc { fill: transparent; }
.hvl-portrait.is-stage { overflow: visible; }
.hvl-word { font: 900 1em var(--hvl-sans); letter-spacing: -.01em; paint-order: stroke; stroke: #fbfaf6; stroke-width: 10px; stroke-linejoin: round; dominant-baseline: middle; }
.hvl-karaoke { position: absolute; bottom: 12px; left: 23%; right: 23%; background: var(--hvl-card); border-radius: 8px; padding: 6px 10px; display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 10px; min-height: 30px; font: 700 clamp(12px,1.2cqw,17px) var(--hvl-sans); }
.hvl-karaoke span { color: var(--hvl-fg4); transition: color .08s, transform .08s; }
.hvl-karaoke span.is-past { color: var(--hvl-fg2); }
.hvl-karaoke span.is-now { color: var(--hvl-accent); transform: scale(1.12) translateY(-1px); }
.hvl-stage .hvl-portrait-disc { fill: var(--hvl-sun, #ff6337); }
.hvl-stage .hvl-portrait { --hvl-accent: #d5421f; }
.hvl-stage .hvl-label rect { stroke: #242221; }
.hvl-stage .hvl-label path { stroke: #242221; stroke-width: 1.1; stroke-opacity: 1; }
.hvl-stage .hvl-label text { fill: #1a1a19; }
.hvl-stage .hvl-label-dot { fill: #242221; }
.hvl-stage .hvl-handle-ring { fill: #fff5ea; stroke: #2d2624; }
.hvl-stage .hvl-handle-dot { fill: #f34917; }
.hvl-mouth-cavity { fill: #2a1b22; }
.hvl-mouth-tongue { fill: #a8566c; }
.hvl-mouth-teeth { fill: #fbfaf6; }
.hvl-art-tone { fill: color-mix(in oklab, var(--hvl-ink) 38%, var(--hvl-skin)); }
.hvl-xray { opacity: .5; pointer-events: none; }
.hvl-cutaway { opacity: 0; transition: opacity .3s ease; pointer-events: none; }
.hvl-cutaway.is-on { opacity: 1; }
.hvl-handle { cursor: grab; touch-action: none; }
.hvl-handle:active { cursor: grabbing; }
.hvl-handle-ring { fill: color-mix(in oklab, var(--hvl-accent) 16%, transparent); stroke: var(--hvl-accent); stroke-width: 1.5; transition: r .15s; }
.hvl-handle:hover .hvl-handle-ring { fill: color-mix(in oklab, var(--hvl-accent) 30%, transparent); }
.hvl-handle-dot { fill: var(--hvl-accent); }
.hvl-label path { stroke-width: .9; }
.hvl-labels { pointer-events: none; }
.hvl-label text { font: 600 9px var(--hvl-mono); fill: var(--hvl-fg2); letter-spacing: .08em; text-transform: uppercase; }
.hvl-label rect { fill: var(--hvl-skin); stroke: color-mix(in oklab, var(--hvl-accent) 45%, transparent); stroke-width: .8; }
.hvl-label path { stroke: var(--hvl-accent); stroke-opacity: .65; }
.hvl-label-dot { fill: var(--hvl-accent); }
.hvl-blink { transform-box: fill-box; transform-origin: 50% 40%; animation: hvl-blink 5.2s infinite; }
@keyframes hvl-blink { 0%, 93%, 100% { transform: scaleY(1); } 95.5% { transform: scaleY(0.08); } }
.hvl-bead { fill: var(--hvl-accent); transition: opacity .08s linear; }
.hvl-bead.is-shut { fill: var(--hvl-warm); }
.hvl-particles circle { fill: var(--hvl-skin); stroke: var(--hvl-accent); stroke-width: .9; }
.hvl-seal circle { fill: color-mix(in oklab, var(--hvl-warm) 22%, transparent); stroke: var(--hvl-warm); stroke-width: 1.4; }
.hvl-seal path { stroke: var(--hvl-warm); stroke-width: 1.8; stroke-linecap: round; }
.hvl-air path { animation: hvl-flow 1.1s linear infinite; }
.hvl-air.is-fast path { animation-duration: .6s; }
@keyframes hvl-flow { to { stroke-dashoffset: -22; } }
@media (prefers-reduced-motion: reduce) { .hvl-air path, .hvl-blink { animation: none; } .hvl-particles { display: none; } .hvl-cutaway { transition: none; } }

/* Mode navigation & voice selection */
.hvl-console { height: var(--height); overflow: hidden; display: flex; flex-direction: column; min-width: 0; }
.hvl-console:has(.hvl-play) { height: auto; }
.hvl-tabs { display: flex; border-bottom: 1px solid var(--hvl-line); padding: 0 10px; }
.hvl-tab { appearance: none; flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; height: 51px; border: 0; background: transparent;
  font: 530 14px var(--hvl-sans); color: var(--hvl-fg3); cursor: pointer; }
.hvl-tab:hover { color: var(--hvl-fg); }
.hvl-tab.is-active { color: var(--hvl-accent); box-shadow: 0 2px 0 var(--hvl-accent); font-weight: 680; }
.hvl-presets { display: flex; gap: 11px; align-items: center; padding: 11px 20px; border-bottom: 1px solid var(--hvl-line2); }
.hvl-switcher, .hvl-presets form { display: flex; align-items: center; min-width: 0; gap: 6px; }
.hvl-presets form { flex: 1; }
.hvl-presets form input { min-width: 0; flex: 1; }
.hvl-switcher { border: 1px solid var(--hvl-line); border-radius: 7px; gap: 0; height: 34px; }
.hvl-switcher:focus-within { border-color: var(--hvl-accent); }
.hvl-switcher button, .hvl-switcher label { display: flex; align-items: center; justify-content: center; height: 100%; }
.hvl-switcher button { border: 0; width: 32px; background: transparent; color: var(--hvl-fg2); cursor: pointer; }
.hvl-switcher button:hover { color: var(--hvl-accent); }
.hvl-switcher svg { width: 15px; height: 15px; flex: none; }
.hvl-switcher label { position: relative; width: clamp(125px, 11cqw, 185px); min-width: 0; padding: 0 10px; gap: 8px; border-inline: 1px solid var(--hvl-line2); }
.hvl-switcher span { flex: 1; font: 600 13px var(--hvl-sans); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.hvl-switcher select { position: absolute; inset: 0; opacity: 0; width: 100%; cursor: pointer; }
.hvl-tune { margin-left: auto; }
.hvl-panel { padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 13px; overflow: auto; flex: 1; min-width: 0; scrollbar-color: var(--hvl-line) transparent; scrollbar-width: thin; }
.hvl-panel > * { flex-shrink: 0; min-width: 0; }
.hvl-panel :where(input, select, label) { max-width: 100%; }
.hvl-section-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0; }
.hvl-section-title h3 { margin: 0; font: 640 14px/1.3 var(--hvl-sans); letter-spacing: -.015em; }
.hvl-panel .hvl-section-title > span { font-size: 12px; color: var(--hvl-fg3); }
.hvl-play { gap: 9px; padding-block: 13px 16px; flex: 1 0 auto; }
.hvl-vowels { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 7px; }
.hvl-vowel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; height: clamp(46px,5.6vh,62px); border-radius: 8px;
  border: 1px solid var(--hvl-line); background: var(--hvl-soft); cursor: pointer; box-shadow: 0 1px 1px #15120b0a; transition: background .1s, border-color .1s; }
.hvl-vowel b { font: 500 21px/1.12 var(--hvl-sans); }
.hvl-vowel small { font: 450 11px/1.2 var(--hvl-sans); color: var(--hvl-fg3); }
.hvl-vowel:hover { border-color: var(--hvl-fg4); }
.hvl-vowel.is-active { border-color: var(--hvl-accent); background: color-mix(in oklab, var(--hvl-accent) 10%, var(--hvl-card)); color: var(--hvl-accent); box-shadow: inset 0 0 0 .5px var(--hvl-accent); }
.hvl-vowel.is-active small { color: inherit; }
.hvl-vowel:active { transform: translateY(1px); }
.hvl-play-grid { display: grid; flex: 1 0 auto; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: 22px; margin-top: 5px; }
.hvl-vowel-control, .hvl-play-tools { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.hvl-play-tools { justify-content: space-between; }
.hvl-play-tools .hvl-note { font-size: 11.5px; line-height: 1.2; }
.hvl-play-tools .hvl-slider { margin-top: 2px; }
.hvl-sustain { width: 100%; height: clamp(38px,4.9vh,52px); font-size: 14px; touch-action: none; user-select: none; }
.hvl-sustain[aria-pressed=true] { box-shadow: inset 0 2px 6px #0003; }
.hvl-articulations { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.hvl-articulations .hvl-btn { touch-action: none; padding: 0 4px; height: clamp(33px,4vh,48px); background: var(--hvl-soft); }
.hvl-articulations .hvl-btn svg { width: 18px; height: 18px; color: var(--hvl-fg3); }
.hvl-articulations .hvl-btn.is-on { background: color-mix(in srgb, var(--hvl-accent) 10%, transparent); }
.hvl-articulations .hvl-btn.is-on svg { color: inherit; }
.hvl-pad { position: relative; flex: 1; min-height: 175px; border-radius: 9px; border: 1px solid var(--hvl-line); touch-action: none; cursor: crosshair; overflow: clip; user-select: none;
  --grid: color-mix(in oklab, var(--hvl-fg) 8%, transparent);
  background: linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 100% 25%,
              linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 25% 100%,
              radial-gradient(circle, var(--grid) .85px, transparent 1px) center / 10px 10px, var(--hvl-soft); }
.hvl-pad .mark { position: absolute; transform: translate(-50%, -50%); font: 500 13px/1 var(--hvl-sans); color: var(--hvl-fg2); pointer-events: none; }
.hvl-pad .puck { position: absolute; width: 21px; height: 21px; transform: translate(-50%, -50%); border-radius: 50%; border: 1.5px solid var(--hvl-accent);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--hvl-accent) 12%, transparent), 0 0 30px 8px color-mix(in srgb, var(--hvl-accent) 15%, transparent); pointer-events: none; }
.hvl-pad .puck::before, .hvl-pad .puck::after { content: ''; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); height: 1px; width: 960px; background: linear-gradient(90deg, currentColor calc(50% - 11px), transparent calc(50% - 11px) calc(50% + 11px), currentColor calc(50% + 11px)); color: var(--hvl-accent); opacity: .55; }
.hvl-pad .puck::after { transform: translate(-50%, -50%) rotate(90deg); }
.hvl-pad .live { position: absolute; width: 6px; height: 6px; transform: translate(-50%, -50%); border-radius: 50%; background: var(--hvl-accent); pointer-events: none; }
.hvl-pad .axis { position: absolute; font: 550 9px/1 var(--hvl-mono); letter-spacing: .06em; text-transform: uppercase; color: var(--hvl-fg3); pointer-events: none; top: 50%; right: 6px; transform: translateY(-50%); background: var(--hvl-soft); padding: 2px; }
.hvl-pad .axis:has(+ .axis) { right: auto; left: 6px; }
.hvl-controls { gap: 20px; }
.hvl-speech .hvl-sliders { grid-template-columns: repeat(2,minmax(0,1fr)); }
.hvl-phones { overflow-wrap: anywhere; }
.hvl-phones .hvl-word { min-width: 0; }
.hvl-phones .hvl-word > div { flex-wrap: wrap; }
.hvl-sing .hvl-row { gap: 6px; }
.hvl-sing .hvl-btn { height: 31px; padding: 0 8px; font-size: 12px; }
.hvl-sing .hvl-row label { font-size: 12px; }
.hvl-sing select { padding-inline: 6px; }
.hvl-sing .hvl-examples { width: 102px; height: 28px; }
.hvl-delivery { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px 18px; }
.hvl-sing .hvl-direction { padding-top: 2px; }
.hvl-sing .hvl-direction select { max-width: 115px; }
.hvl-sing .hvl-roll { height: clamp(175px, 25vh, 290px); }
.hvl-sing .hvl-lyrics { height: 34px; }
.hvl-sing .hvl-song-tools { gap: 6px 9px; }
.hvl-sing .hvl-song-tools .hvl-row:first-child { display: contents; }
.hvl-sing .hvl-tempo { margin-left: auto; }
.hvl-controls h3 { margin: 0 0 12px; }
.hvl-controls section + section { border-top: 1px solid var(--hvl-line2); padding-top: 15px; }
.hvl-disclosure summary { cursor: pointer; padding: 6px 0; }
.hvl-disclosure summary::-webkit-details-marker { display: none; }
.hvl-analysis .hvl-scopes { margin-top: 12px; }
.hvl-analysis[open] summary svg:last-child { transform: rotate(180deg); }


.hvl-sliders { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px 14px; }
.hvl-slider { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.hvl-slider-head { display: flex; justify-content: space-between; gap: 6px; font-size: 11.5px; }
.hvl-slider-head label { color: var(--hvl-fg2); font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hvl-slider-head output { font: 500 11px var(--hvl-mono); color: var(--hvl-fg3); font-variant-numeric: tabular-nums; }
.hvl-slider.is-agent .hvl-slider-head output { color: var(--hvl-accent); }
.hvl-range { -webkit-appearance: none; appearance: none; width: 100%; height: 18px; background: transparent; margin: 0; cursor: pointer; --p: 50%; }
.hvl-range::-webkit-slider-runnable-track { height: 4px; border-radius: 3px; background: linear-gradient(90deg, var(--hvl-accent) var(--p), color-mix(in oklab, var(--hvl-fg) 12%, transparent) var(--p)); }
.hvl-range::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; margin-top: -5px; background: var(--hvl-skin);
  border: 2px solid var(--hvl-accent); box-shadow: 0 1px 2px rgba(0,0,0,.15); }
.hvl-range:focus-visible { outline: none; }
.hvl-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px color-mix(in oklab, var(--hvl-accent) 30%, transparent); }
.hvl-group { border-top: 1px solid var(--hvl-line2); padding-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.hvl-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.hvl-seg { display: inline-flex; border: 1px solid var(--hvl-line); border-radius: 8px; padding: 2px; gap: 2px; }
.hvl-seg button { border: 0; background: transparent; height: 24px; padding: 0 10px; border-radius: 6px; font-size: 12px; font-weight: 550; color: var(--hvl-fg3); cursor: pointer; }
.hvl-seg button.is-active { background: color-mix(in oklab, var(--hvl-accent) 13%, transparent); color: var(--hvl-fg); }
.hvl-check { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--hvl-fg2); cursor: pointer; user-select: none; }
.hvl-check input { margin: 0; cursor: pointer; width: 14px; height: 14px; accent-color: var(--hvl-accent); }
.hvl-stage-head .hvl-check input, .hvl-play-grid .hvl-check input { appearance: none; width: 24px; border-radius: 10px; background: var(--hvl-fg4); display: flex; align-items: center; padding: 2px; }
.hvl-check input::before { content: ''; display: block; width: 10px; height: 10px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #15141240; transition: transform .15s; }
.hvl-check input:checked { background: var(--hvl-accent); }
.hvl-check input:checked::before { transform: translateX(10px); }

/* Speak */
.hvl-textarea { width: 100%; min-height: 84px; resize: vertical; border-radius: 8px; border: 1px solid var(--hvl-line); background: transparent; color: inherit;
  font: 14px/1.5 var(--hvl-sans); padding: 10px 12px; }
.hvl-textarea:focus, .hvl-input:focus { outline: none; border-color: var(--hvl-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--hvl-accent) 15%, transparent); }
.hvl-input { height: 30px; border-radius: 8px; border: 1px solid var(--hvl-line); background: transparent; color: inherit; font: 13px var(--hvl-sans); padding: 0 10px; }
.hvl-phones { display: flex; flex-wrap: wrap; gap: 8px 10px; }
.hvl-beasts { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.hvl-beast { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--hvl-line); }
.hvl-beast b { font-size: 14px; }
.hvl-beast > span { font-size: 12px; color: var(--hvl-fg3); line-height: 1.4; }
.hvl-beat { gap: 9px; }
.hvl-beat .hvl-slider { flex: 1; min-width: 120px; max-width: 250px; margin-left: auto; }
.hvl-beat .hvl-select { max-width: 135px; }
.hvl-beat .hvl-section-title { border-top: 1px solid var(--hvl-line2); padding-top: 5px; }
.hvl-beat .hvl-section-title .hvl-btn { height: 26px; }
.hvl-pads { display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); gap: 6px; }
.hvl-pad-btn { cursor: pointer; display: flex; flex-direction: column; gap: 5px; align-items: center; padding: 9px 0; border-radius: 8px; border: 1px solid var(--hvl-line);
  font-size: 12px; font-weight: 550; background: var(--hvl-soft); transition: transform .06s, background .1s; }
.hvl-pad-btn:hover { background: color-mix(in oklab, var(--hvl-accent) 10%, transparent); }
.hvl-pad-btn:active { transform: scale(.97); border-color: var(--hvl-accent); }
.hvl-pad-btn span { font: 650 13px var(--hvl-mono); color: var(--hvl-accent); }
.hvl-seq { display: grid; gap: 4px; overflow-x: auto; padding: 2px; }
.hvl-seq-row { display: grid; grid-template-columns: 56px repeat(var(--steps), minmax(15px, 1fr)); gap: 4px; align-items: center; }
.hvl-seq-row > button:nth-child(4n + 6) { margin-left: 3px; }
.hvl-seq-label { font-size: 11px; color: var(--hvl-fg3); }
.hvl-seq-cell { all: unset; cursor: pointer; height: clamp(19px,2.4vh,26px); border-radius: 5px; background: color-mix(in oklab, var(--hvl-fg) 6%, transparent); }
.hvl-seq-cell.is-beat { background: color-mix(in oklab, var(--hvl-fg) 11%, transparent); }
.hvl-seq-cell:hover { box-shadow: inset 0 0 0 1px var(--hvl-fg4); }
.hvl-seq-cell.is-on { background: var(--hvl-accent); }
.hvl-seq-cell.is-now { outline: 2px solid color-mix(in oklab, var(--hvl-accent) 55%, transparent); outline-offset: 1px; }
.hvl-chart { display: grid; gap: 2px; overflow-x: auto; }
.hvl-chart-row { display: grid; grid-template-columns: 74px repeat(9, minmax(40px, 1fr)); gap: 2px; }
.hvl-chart-head { font-size: 10.5px; color: var(--hvl-fg3); padding: 4px 4px; align-self: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hvl-chart-cell { display: flex; flex-wrap: wrap; gap: 2px; padding: 2px; min-height: 30px; border-radius: 6px; background: var(--hvl-bg2, rgba(127,127,127,.06)); }
.hvl-chart-cell .hvl-ph { cursor: pointer; border-top: 0; border-left: 0; border-right: 0; }
.hvl-word { display: flex; flex-direction: column; gap: 3px; }
.hvl-word > span { font-size: 10.5px; color: var(--hvl-fg3); }
.hvl-word.is-guess > span { color: var(--hvl-warm); }
.hvl-word > div { display: flex; gap: 2px; }
.hvl-ph { font: 500 12.5px var(--hvl-mono); padding: 2px 5px; border-radius: 5px; background: color-mix(in oklab, var(--hvl-fg) 5%, transparent); color: var(--hvl-fg2);
  border-bottom: 2px solid var(--c, transparent); transition: background .08s; }
.hvl-ph.is-now { background: var(--hvl-accent); color: var(--ui-bg-elevated, #fff); }
.hvl-ph.is-stress { font-weight: 700; color: var(--hvl-fg); }
.hvl-legend { display: flex; gap: 10px; flex-wrap: wrap; font-size: 10.5px; color: var(--hvl-fg3); }
.hvl-legend i { display: inline-block; width: 10px; height: 3px; border-radius: 2px; background: var(--c); margin-right: 4px; vertical-align: middle; }
.hvl-warning { font-size: 11.5px; color: var(--hvl-warm); }
.hvl-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.hvl-chip { border: 1px solid var(--hvl-line2); background: transparent; border-radius: 99px; height: 26px; padding: 0 11px; font-size: 11.5px; color: var(--hvl-fg2); cursor: pointer; }
.hvl-chip:hover { border-color: var(--hvl-accent); color: var(--hvl-fg); }
.hvl-timeline { width: 100%; height: 150px; display: block; border-radius: 8px; border: 1px solid var(--hvl-line2); }

/* Sing */
.hvl-roll { position: relative; border: 1px solid var(--hvl-line); border-radius: 8px; overflow: auto; height: 260px; touch-action: none; }
.hvl-roll canvas { display: block; }

/* Scopes */
.hvl-scopes { display: grid; grid-template-columns: 1.3fr 1.3fr 0.95fr 1.05fr; gap: 14px; }
.hvl-scope { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.hvl-scope header { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
.hvl-scope header small { font: 500 10px var(--hvl-mono); color: var(--hvl-fg4); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hvl-scope canvas { width: 100%; height: 112px; display: block; }
.hvl-glottal { display: flex; gap: 10px; align-items: center; min-width: 0; }
.hvl-glottal canvas { flex: 1; min-width: 0; }
.hvl-folds { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; flex: none; }
.hvl-folds svg { width: 72px; height: 72px; }
.hvl-folds figcaption { font: 500 8.5px var(--hvl-mono); color: var(--hvl-fg4); letter-spacing: .04em; white-space: nowrap; }
.hvl-folds-ring { fill: color-mix(in oklab, var(--hvl-accent) 6%, transparent); stroke: var(--hvl-line); }
.hvl-glottis { fill: var(--hvl-ink); opacity: .85; }
.hvl-fold-l, .hvl-fold-r { fill: var(--hvl-flesh); stroke: var(--hvl-accent); stroke-width: 1; }
.hvl-badge { font: 600 8.5px var(--hvl-mono); letter-spacing: .1em; text-transform: uppercase; padding: 2px 5px; border-radius: 4px; border: 1px solid var(--hvl-line);
  color: var(--hvl-fg3); white-space: nowrap; }
.hvl-badge.is-measured { border-color: color-mix(in oklab, var(--hvl-good) 50%, transparent); color: var(--hvl-good); }
.hvl-badge.is-model { border-color: color-mix(in oklab, var(--hvl-accent) 50%, transparent); color: var(--hvl-accent); }

/* Keyboard */
.hvl-keys-card { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 11px; }
.hvl-keys-card .hvl-section-title { flex-wrap: wrap; }
.hvl-keys-card .hvl-btn { height: 29px; }
.hvl-keymap { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--hvl-fg3); margin-right: 12px; }
.hvl-keymap kbd { font: 500 11px/18px var(--hvl-mono); padding: 0 4px; min-width: 19px; text-align: center; border: 1px solid var(--hvl-line); border-bottom-width: 2px; border-radius: 4px; }
.hvl-keymap kbd:nth-child(3) { margin-left: 10px; }
.hvl-octave { width: 29px; padding: 0; font-size: 16px; }

.hvl-jam { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 11.5px; color: var(--hvl-fg2); }
.hvl-jam-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 46ch; }
.hvl-jam.is-answering .hvl-jam-text { color: var(--hvl-accent); font-weight: 600; }
.hvl-jam-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--hvl-fg3); }
.hvl-jam.is-playing .hvl-jam-dot { background: #e5484d; }
.hvl-jam.is-waiting .hvl-jam-dot, .hvl-jam.is-answering .hvl-jam-dot { background: var(--hvl-accent); animation: hvl-jam-pulse 0.9s ease-in-out infinite; }
@keyframes hvl-jam-pulse { 50% { transform: scale(1.7); opacity: 0.45; } }
@media (prefers-reduced-motion: reduce) { .hvl-jam-dot { animation: none !important; } }
.hvl-keys { position: relative; height: clamp(92px,11.5vh,148px); display: flex; user-select: none; touch-action: none; background: #252523; border-radius: 6px; padding-top: 2px; }
.hvl-key { flex: 1; border: 1px solid #a8a8a4; border-left: 0; border-top: 0; background: linear-gradient(#d8d8d6, #fcfcfa 11%, #fff 80%, #f6f6f3); border-radius: 0 0 5px 5px; position: relative; cursor: pointer;
  box-shadow: inset 0 -4px #e3e2de, inset 0 6px 8px -7px #2224; color: #676766; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 10px; font: 500 11px var(--hvl-mono); }
.hvl-key:focus-visible { outline: 3px solid var(--hvl-accent); outline-offset: -5px; }
.hvl-key:first-child { border-left: 1px solid #a8a8a4; }
.hvl-key:hover { background: color-mix(in srgb, var(--hvl-accent) 7%, #fff); }
.hvl-key.is-black { position: absolute; top: 0; height: 61%; width: calc(100% / var(--whites) * .62); background: linear-gradient(90deg,#161617,#282829 9%,#222224 91%,#101011); z-index: 2;
  color: #d5d5d0; border: 1px solid #131312; border-top: 0; border-radius: 0 0 4px 4px; box-shadow: 0 3px 3px #1113, inset 0 -6px 0 #111112, inset 0 -7px 0 #494949; padding-bottom: 12px; }
.hvl-key.is-black:hover { background: #39393a; }
.hvl-key.is-down, .hvl-key.is-black.is-down { background: var(--hvl-accent); color: var(--hvl-card); box-shadow: inset 0 -3px 0 #0002, inset 0 7px 14px #0002; }
.hvl-octave-mark { color: var(--hvl-accent); position: absolute; left: 0; right: 0; text-align: center; bottom: 49%; font-size: 10px; font-weight: 600; }
.hvl-key.is-down .hvl-octave-mark { color: inherit; }
.hvl-root[data-dark] .hvl-key:not(.is-black,.is-down) { background: linear-gradient(#979994, #cecec9 15%, #dcdcd6); box-shadow: inset 0 -4px #b2b2ae; color: #3a3936; border-color: #777973; }
.hvl-root[data-dark] .hvl-key:not(.is-down) .hvl-octave-mark { color: #383937; }

/* Loop deck */
.hvl-deck { padding: 13px 18px; display: flex; flex-direction: column; gap: 12px; }
.hvl-deck-head, .hvl-transport, .hvl-tape-slots, .hvl-layer > div { display: flex; align-items: center; }
.hvl-deck-head { gap: 18px; flex-wrap: wrap; }
.hvl-transport { gap: 8px; flex-wrap: wrap; }
.hvl-record i { background: var(--hvl-bad); width: 10px; height: 10px; border-radius: 50%; }
.hvl-record.is-on { border-color: var(--hvl-bad); color: var(--hvl-bad); }
.hvl-record.is-on i { animation: hvl-jam-pulse .7s ease-in-out infinite; }
.hvl-transport output { font: 500 12px var(--hvl-mono); margin-left: 6px; }
.hvl-tape-slots { margin-left: auto; gap: 7px; }
.hvl-tape-slots i { border: 1px dashed var(--hvl-line); border-radius: 5px; background: var(--hvl-soft); color: var(--hvl-fg4); padding: 7px 12px; font: 550 11px var(--hvl-mono); }
.hvl-save-loop { margin-left: auto; }
.hvl-layers { display: grid; gap: 12px; grid-template-columns: repeat(4,minmax(0,1fr)); }
.hvl-layer { border-radius: 8px; border: 1px solid var(--hvl-line); padding: 6px 12px 9px; background: var(--hvl-soft); color: var(--hvl-accent); }
.hvl-layer:nth-child(2) { color: var(--hvl-good); }
.hvl-layer:nth-child(3) { color: var(--ui-purple, #9372cb); }
.hvl-layer:nth-child(4) { color: var(--ui-cyan, #279aaf); }
.hvl-layer > div { font-size: 13px; gap: 4px; }
.hvl-layer b { font: 600 12px var(--hvl-mono); }
.hvl-layer span { color: var(--hvl-fg); margin: 0 auto 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hvl-layer .hvl-btn { height: 28px; width: 28px; padding: 0; }
.hvl-layer > svg { display: block; width: 100%; height: 35px; margin: 5px 0; }
.hvl-layer.is-muted > svg { opacity: .35; }
.hvl-layer.is-muted .hvl-btn[aria-pressed] { color: var(--hvl-bad); }
.hvl-layer input { vertical-align: middle; }

.hvl-toast { position: fixed; right: 22px; bottom: 22px; z-index: 50; display: flex; gap: 10px; align-items: center; padding: 10px 12px 10px 14px; border-radius: 10px;
  border: 1px solid var(--hvl-line); background: var(--ui-bg-elevated, #fff); box-shadow: 0 8px 30px rgba(0,0,0,.14); font-size: 12.5px; max-width: 420px; animation: hvl-rise .2s ease-out; }
@keyframes hvl-rise { from { transform: translateY(8px); opacity: 0; } }
.hvl-empty { color: var(--hvl-fg3); font-size: 12px; }

@media (max-height: 820px) {
  @container (min-width: 866px) {
    .hvl-shell { --gap: 11px; }
    .hvl-main { --height: 460px; }
    .hvl-top { min-height: 48px; }
    .hvl-panel.hvl-play { padding-block: 10px 12px; gap: 8px; }
    .hvl-play-grid { margin-top: 2px; }
    .hvl-play-tools .hvl-note { display: none; }
    .hvl-tab { height: 44px; }
    .hvl-presets { padding-block: 9px; }
    .hvl-keys-card { gap: 8px; padding-block: 9px 11px; }
    .hvl-keys { height: 89px; }
    .hvl-deck { padding-block: 9px; }
  }
}
@container (max-width: 1190px) {
  .hvl-meter { display: none; }
  .hvl-monitor label { padding-inline: 0; }
  .hvl-shell { --gap: 12px; padding-inline: 16px; }
  .hvl-top { gap: 12px; }
  .hvl-stage-head { padding-inline: 14px; }
  .hvl-view-options { gap: 10px; }
  .hvl-now, .hvl-demo { left: 14px; }
  .hvl-now-label { font-size: 12px; }
  .hvl-trace { width: 72px; }
  .hvl-now { top: 4%; }
  .hvl-pitch { display: grid; }
  .hvl-readouts dd { font-size: 11px; }
  .hvl-readouts dt, .hvl-readouts small { font-size: 10px; }
  .hvl-presets { gap: 6px; padding-inline: 14px; }
  .hvl-panel { padding-inline: 14px; }
  .hvl-play-grid { gap: 14px; }
  .hvl-articulations .hvl-btn { font-size: 12px; }
  .hvl-play-tools .hvl-note { font-size: 10.5px; }
  .hvl-keys-card:has(.hvl-jam) .hvl-keymap { display: none; }
  .hvl-scopes { grid-template-columns: 1fr 1fr; }
}
@container (max-width: 1010px) {
  .hvl-top { gap: 8px; }
  .hvl-project { padding-left: 8px; }
  .hvl-project input { width: 102px; }
  .hvl-top .hvl-btn { padding: 0 6px; }
  .hvl-actions .hvl-btn:not(.is-ghost) { padding-inline: 9px; }
  .hvl-monitor label input { width: 60px; }
  .hvl-play-grid { grid-template-columns: 1fr 1fr; }
  .hvl-presets .is-ghost span, .hvl-tape-slots { display: none; }
  .hvl-deck-head { gap: 10px; }
  .hvl-layers { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .hvl-keymap { display: none; }
  .hvl-tab { font-size: 13px; gap: 5px; padding: 0 2px; }
  .hvl-portrait-wrap .hvl-portrait { left: 3%; width: 95%; }
  .hvl-portrait-wrap { display: flex; flex-direction: column; }
  .hvl-now { display: flex; gap: 8px; align-items: center; top: 10px; max-width: 93%; width: 93%; }
  .hvl-now-symbol { font-size: 38px; }
  .hvl-now-label { margin: 0; max-width: 43%; }
  .hvl-pitch { margin-left: auto; display: block; }
  .hvl-trace { width: 80px; margin: 0; }
  .hvl-portrait-wrap .hvl-portrait { height: calc(100% - 60px); }
  .hvl-model-switch { right: 14px; }
  .hvl-karaoke { right: 30%; }
  .hvl-model-info { gap: 7px; left: 12px; font-size: 10px; }
  .hvl-orbit-hint { bottom: 22px; }
  .hvl-demo, .hvl-model-switch { bottom: 12px; height: 33px; padding: 0 11px; font-size: 12px; }
  .hvl-view-options { gap: 7px; }
  .hvl-readouts div { padding-inline: 2px; }
  .hvl-readouts dd { font-size: 10.5px; }
  .hvl-stage-head h2 { font-size: 14px; }
  .hvl-stage-head h2 svg { display: none; }
}
@container (max-width: 865px) {
  .hvl-top { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
  .hvl-actions { grid-area: 1 / 2; justify-self: end; }
  .hvl-monitor { justify-self: end; }
  .hvl-project { border: 0; padding: 0; }
  .hvl-project input { width: 140px; }
  .hvl-monitor label input { width: 85px; }
  .hvl-main { grid-template-columns: 1fr; }
  .hvl-portrait-wrap .hvl-portrait { width: 86%; left: 10%; height: 98%; }
  .hvl-stage { height: 405px; min-height: 0; }
  .hvl-stage-head h2 svg { display: block; }
  .hvl-view-options { gap: 15px; }
  .hvl-now { display: block; width: 21%; top: 7%; }
  .hvl-now-symbol { font-size: 50px; }
  .hvl-now-label { margin: 4px 0 17px; max-width: none; }
  .hvl-pitch { display: grid; }
  .hvl-trace { margin-top: 4px; }
  .hvl-readouts { padding: 10px 2px; }
  .hvl-readouts dd { font-size: 12px; }
  .hvl-console { height: auto; }
  .hvl-console .hvl-panel { max-height: 640px; flex: auto; }
  .hvl-console .hvl-play { max-height: none; }
  .hvl-pad { min-height: 193px; }
  .hvl-play-grid { margin-top: 4px; }
  .hvl-controls { height: 410px; }
  .hvl-deck.is-recording { position: sticky; bottom: 6px; z-index: 5; box-shadow: 0 3px 20px #0002; }
  .hvl-deck.is-recording :is(.hvl-layers, small, .hvl-save-loop) { display: none; }
}
@container (max-width: 560px) {
  .hvl-pads { grid-template-columns: repeat(4,minmax(0,1fr)); }
  .hvl-seq-row { gap: 3px; }
  .hvl-beat .hvl-slider { max-width: none; }
  .hvl-beat .hvl-section-title > span { font-size: 10px; }
  .hvl-shell { --gap: 10px; padding-inline: 10px; }
  .hvl-brand { gap: 6px; }
  .hvl-mark { width: 27px; height: 27px; }
  .hvl-brand h1 { font-size: 19px; }
  .hvl-actions { gap: 4px; }
  .hvl-actions .hvl-btn { height: 32px; font-size: 12px; gap: 5px; }
  .hvl-actions .hvl-btn svg { width: 14px; height: 14px; }
  .hvl-actions .hvl-btn:not(.is-ghost) { padding-inline: 8px; }
  .hvl-project input { width: min(27cqw,130px); font-size: 12px; }
  .hvl-project .hvl-btn svg { width: 15px; height: 15px; }
  .hvl-monitor label input { width: 55px; }
  .hvl-monitor { gap: 0; }
  .hvl-monitor .hvl-btn { font-size: 12px; }
  .hvl-stage { height: clamp(303px, 80cqw, 370px); }
  .hvl-stage-head { padding: 11px 11px 2px; }
  .hvl-stage-head h2 svg { display: none; }
  .hvl-stage-head h2 { font-size: 13px; }
  .hvl-view-options { gap: 8px; }
  .hvl-root .hvl-check { font-size: 11px; gap: 4px; }
  .hvl-now, .hvl-demo { left: 11px; }
  .hvl-model-switch { right: 10px; }
  .hvl-model-info { left: 10px; font-size: 10px; gap: 6px; top: 10px; }
  .hvl-model .hvl-btn { top: 5px; right: 8px; height: 22px; padding: 0 5px; }
  .hvl-model label { left: 10px; right: 10px; bottom: 44px; gap: 4px; font-size: 11px; }
  .hvl-model output { font-size: 10px; }
  .hvl-model canvas { top: 12%; height: calc(88% - 61px); }
  .hvl-orbit-hint { font-size: 10px; bottom: 18px; }
  .hvl-karaoke { left: 23%; right: 28%; gap: 2px 4px; bottom: 5px; padding: 3px; font-size: 11px; }
  .hvl-now { top: 3%; }
  .hvl-now-symbol { font-size: 38px; }
  .hvl-now-label { font-size: 10.5px; margin: 3px 0 10px; }
  .hvl-trace { width: 55px; }
  .hvl-pitch { font-size: 14px; }
  .hvl-pitch small { font-size: 10px; }
  .hvl-portrait-wrap .hvl-portrait { left: 16%; width: 82%; }
  .hvl-demo, .hvl-model-switch { height: 31px; padding: 0 9px; gap: 3px; font-size: 11px; bottom: 8px; }
  .hvl-readouts { padding: 8px 0; }
  .hvl-readouts dd { font-size: 10px; margin-top: 2px; }
  .hvl-readouts dt, .hvl-readouts small { font-size: 9px; }
  .hvl-tabs { padding: 0 5px; }
  .hvl-tab { flex-direction: column; gap: 3px; font-size: 11px; height: 48px; }
  .hvl-presets { padding: 9px 10px; gap: 5px; }
  .hvl-switcher label { width: 123px; }
  .hvl-presets .hvl-btn { padding: 0 6px; font-size: 12px; }
  .hvl-presets .hvl-kicker { display: none; }
  .hvl-panel { padding: 11px 10px 13px; }
  .hvl-vowels { gap: 4px; }
  .hvl-vowel { height: 45px; padding: 0; }
  .hvl-vowel b { font-size: 17px; }
  .hvl-vowel small { font-size: 9.5px; }
  .hvl-play-grid { gap: 12px; }
  .hvl-play-tools .hvl-note, .hvl-articulations svg { display: none; }
  .hvl-sustain { font-size: 12px; padding: 0; }
  .hvl-switcher label { padding-inline: 5px; gap: 4px; }
  .hvl-keymap { display: none; }
  .hvl-play-tools .hvl-section-title { flex-wrap: wrap; gap: 3px; }
  .hvl-play-grid h3 { font-size: 12px; }
  .hvl-vowel-control .hvl-section-title { flex-wrap: wrap; gap: 4px; }
  .hvl-play-tools .hvl-slider-head { flex-wrap: wrap; gap: 2px; }
  .hvl-play-tools .hvl-slider-head output { font-size: 10px; }
  .hvl-articulations { gap: 5px; }
  .hvl-pad .mark { font-size: 11px; }
  .hvl-pad .axis { font-size: 7px; }
  .hvl-pad { min-height: 172px; }
  .hvl-keys-card { padding: 9px 10px 12px; }
  .hvl-keys-title, .hvl-deck h2 { font-size: 14px; gap: 6px; }
  .hvl-keys { height: 95px; }
  .hvl-scopes, .hvl-layers { grid-template-columns: 1fr; }
  .hvl-deck { padding: 12px; }
  .hvl-keys-card .hvl-row { max-width: 100%; }
  .hvl-jam-text { max-width: 25ch; }
  .hvl-deck-head { justify-content: space-between; }
  .hvl-transport { gap: 6px; }
  .hvl-deck .hvl-btn { padding-inline: 9px; font-size: 12px; }
  .hvl-save-loop { margin-left: 0; }
  .hvl-toast { left: 10px; right: 10px; bottom: 10px; }
  .hvl-clip-fields > label, .hvl-clip-edit input, .hvl-clip-edit textarea { min-width: 0; max-width: 100%; }
}
@container (max-width: 385px) {
  .hvl-brand h1 { font-size: 16px; white-space: nowrap; }
  .hvl-brand { gap: 3px; }
  .hvl-mark { width: 22px; }
  .hvl-top { column-gap: 4px; }
  .hvl-model-info { font-size: 9px; }
  .hvl-vowel small { font-size: 8.5px; }
  .hvl-actions .hvl-btn:not(.is-ghost) svg, .hvl-monitor label svg, .hvl-keys-title svg { display: none; }
  .hvl-actions .hvl-btn:not(.is-ghost) { padding: 0 6px; }
  .hvl-top .hvl-btn.is-ghost { padding: 0 4px; }
  .hvl-readouts div:nth-child(3) { display: none; }
  .hvl-root .hvl-check { font-size: 10px; }
  .hvl-play-grid { gap: 8px; }
  .hvl-articulations .hvl-btn { font-size: 11px; }
  .hvl-keys-card .hvl-section-title { gap: 2px; }
}
@media (prefers-reduced-motion: reduce) {
  .hvl-root *, .hvl-root *::before, .hvl-root *::after { animation: none !important; transition: none !important; }
}

.hvl-clip {overflow:hidden;}
.hvl-clip canvas {display:block;width:100%;height:auto;background:#141523;max-height:64vh;object-fit:contain;}
.hvl-clip-tools,.hvl-clip-fields {display:flex;align-items:center;gap:12px;flex-wrap:wrap;}
.hvl-clip-tools {padding:14px 20px;border-bottom:1px solid var(--hvl-line);}
.hvl-clip-edit {border:0;margin:12px 0 0;padding:0 20px 20px;display:grid;gap:14px;}
.hvl-clip-edit legend {font-weight:650;padding:0 0 10px;}
.hvl-clip-edit label {font-size:13px;display:flex;align-items:center;gap:6px;}
.hvl-clip-edit input[type=number] {width:76px;}
.hvl-singer-editor {display:grid;gap:8px;}
.hvl-singer-editor>label {display:grid;gap:4px;}
.hvl-singer-editor small {color:var(--hvl-fg2);}
.hvl-singer-editor textarea {width:100%;min-height:54px;resize:vertical;}
`;
