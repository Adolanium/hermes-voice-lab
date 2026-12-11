import React, {useRef, useState} from 'react';
import {N_SECTIONS, NASAL_SECTIONS} from '../core/engine';
import type {AirwayState} from './AirwayLife';
import {Icon, useCanvas} from './controls';
import {INITIAL_ORBIT, projectTract, sectionArea, sectionName, type Orbit} from './tract-model';

const LAST = N_SECTIONS + NASAL_SECTIONS;
const clampTilt = (v: number) => Math.max(-1.35, Math.min(1.35, v));

/** Draw the acoustic cells back to front. The projected wall of each
 * cylinder is a pair of half ellipses joined at their common tangents. */
function draw(ctx: CanvasRenderingContext2D, w: number, h: number, state: AirwayState, port: number,
  length: number, orbit: Orbit, selected: number) {
  const cells = projectTract(state.areas, port, length, orbit);
  const scale = Math.min(w / 43, h / 40) * N_SECTIONS / length;
  const wave = state.energy;
  let peak = 0.004;
  if (wave) for (let i = 0; i < wave.length; i++) peak = Math.max(peak, wave[i]);
  ctx.save();
  ctx.translate(w * 0.49, h * 0.52);
  // Reference grid on the glottal plane. Its rotation follows the camera.
  ctx.save();
  ctx.translate(0, 15 * length / N_SECTIONS * scale * Math.cos(orbit.tilt));
  ctx.scale(scale, scale * Math.sin(orbit.tilt));
  ctx.rotate(orbit.yaw);
  ctx.beginPath();
  for (let i = -8; i <= 8; i++) {
    ctx.moveTo(i, -8); ctx.lineTo(i, 8);
    ctx.moveTo(-8, i); ctx.lineTo(8, i);
  }
  ctx.restore();
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = '#b3d3e52b';
  ctx.stroke();

  for (const cell of cells) {
    const {index, depth, angle} = cell;
    const nasal = index >= N_SECTIONS;
    const energy = wave && index !== N_SECTIONS ? wave[nasal ? index - 1 : index] : 0;
    const light = Math.sqrt(Math.max(0, energy) / peak);
    const active = index === selected;
    const r = Math.max(1.2, cell.radius * scale);
    const short = Math.max(0.25, Math.abs(depth) * r);
    const half = cell.width * scale * 0.47;
    const side = depth < 0 ? -1 : 1;
    const hue = nasal ? 180 : 14 + 22 * light;
    const brightness = (nasal && port < 0.01 ? 28 : 48) + light * 30;
    const tone = (v: number) => 'hsl(' + hue + ' ' + (nasal ? 56 : 92) + '% ' + Math.max(5, brightness + v) + '%)';
    ctx.save();
    ctx.translate(cell.x * scale, cell.y * scale);
    ctx.rotate(angle);
    ctx.scale(side, 1);
    const wall = ctx.createLinearGradient(0, -r, 0, r);
    wall.addColorStop(0, tone(-12));
    wall.addColorStop(0.18, tone(22));
    wall.addColorStop(0.35, tone(8));
    wall.addColorStop(0.72, tone(-9));
    wall.addColorStop(1, tone(-26));
    ctx.beginPath();
    ctx.ellipse(half, 0, short, r, 0, -Math.PI / 2, Math.PI / 2);
    ctx.ellipse(-half, 0, short, r, 0, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
    ctx.fillStyle = wall;
    ctx.fill();
    ctx.strokeStyle = '#100e1288';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(half, 0, short, r, 0, 0, Math.PI * 2);
    ctx.fillStyle = tone(-25);
    ctx.fill();
    ctx.strokeStyle = tone(22);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(half, 0, short * 0.83, r * 0.84, 0, 0, Math.PI * 2);
    ctx.fillStyle = tone(-39);
    ctx.fill();
    if (active) {
      ctx.beginPath();
      ctx.ellipse(half, 0, short + 2, r + 2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff5c9';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  // Keep the selected cross section visible even on the far side of a bend.
  const cell = cells.find(c => c.index === selected)!;
  const x = w * 0.49 + cell.x * scale, y = h * 0.52 + cell.y * scale;
  const right = x > w * 0.52;
  const end = right ? w - 18 : 18;
  const top = Math.max(32, Math.min(h - 22, y - 36));
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + (right ? 24 : -24), top);
  ctx.lineTo(end, top);
  ctx.strokeStyle = '#fff7dcba';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff7dc';
  ctx.fill();
  ctx.textAlign = right ? 'right' : 'left';
  ctx.font = '600 11px monospace';
  ctx.fillText(sectionName(selected).toUpperCase(), end, top - 7);
}

export function TractView({state, port, length}: {state: AirwayState; port: number; length: number}) {
  const [orbit, setOrbit] = useState(INITIAL_ORBIT);
  const [selected, select] = useState(N_SECTIONS - 1);
  const drag = useRef<{id: number; x: number; y: number; start: Orbit} | null>(null);
  const ref = useCanvas((ctx, w, h) => draw(ctx, w, h, state, port, length, orbit, selected), [state, port, length, orbit, selected]);
  const area = sectionArea(state.areas, port, selected);
  return <div className="hvl-model">
    <div className="hvl-model-info"><span>Oral</span><span>Nasal</span>Brightness tracks energy</div>
    <button className="hvl-btn" aria-label="Reset 3D view" onClick={() => setOrbit(INITIAL_ORBIT)}>{Icon.loop} Reset</button>
    <canvas ref={ref} tabIndex={0} aria-label="3D airway. Drag or use arrow keys to rotate. Home resets the camera."
      onPointerDown={e => {
        if (drag.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {id: e.pointerId, x: e.clientX, y: e.clientY, start: orbit};
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (d?.id !== e.pointerId) return;
        setOrbit({yaw: d.start.yaw - (e.clientX - d.x) * 0.012, tilt: clampTilt(d.start.tilt + (e.clientY - d.y) * 0.012)});
      }}
      onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null; }}
      onKeyDown={e => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
        e.preventDefault();
        setOrbit(e.key === 'Home' ? INITIAL_ORBIT : {
          yaw: orbit.yaw + (e.key === 'ArrowLeft' ? 0.14 : e.key === 'ArrowRight' ? -0.14 : 0),
          tilt: clampTilt(orbit.tilt + (e.key === 'ArrowDown' ? 0.14 : e.key === 'ArrowUp' ? -0.14 : 0)),
        });
      }} />
    <label>
      Inspect
      <input aria-label="Airway section" aria-valuetext={sectionName(selected)} type="range" min="0" max={LAST} step="1" value={selected}
        onChange={e => select(e.currentTarget.valueAsNumber)} />
      <output>{sectionName(selected)} · {area < 0.004 ? 'sealed' : area.toFixed(2) + ' cm²'}</output>
    </label>
    <span className="hvl-orbit-hint">Drag to rotate</span>
  </div>;
}
