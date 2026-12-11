/** The engine is a one-dimensional acoustic line with equal-length cells.
 * The bend is schematic. Every ring's area and axial spacing are in cm. */
import {N_SECTIONS, NASAL_SECTIONS} from '../core/engine';

const PORT = 24;
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

// Same fixed cavity as nasal_areas() in engine/src/tract.rs.
export const nasalAreas = Array.from({length: NASAL_SECTIONS}, (_, i) => {
  const u = (i + 0.5) / NASAL_SECTIONS;
  return (1.1 + 1.5 * smooth(u / 0.25)) * (1 - 0.6 * smooth((u - 0.7) / 0.3));
});

interface Cell {x: number; y: number; dx: number; dy: number; index: number}
function branch(x: number, y: number, n: number, first: number, angle: (i: number) => number) {
  return Array.from({length: n}, (_, i): Cell => {
    const a = angle(i);
    const dx = Math.sin(a), dy = Math.cos(a);
    if (i || first) { x += dx; y += dy; }
    return {x, y, dx, dy, index: first + i};
  });
}

const oral = branch(-10, -15, N_SECTIONS, 0, i => 1.69 * smooth((i - 13) / 15));
const nose = branch(oral[PORT].x, oral[PORT].y, NASAL_SECTIONS + 1, N_SECTIONS,
  i => 1.57 * smooth((i - 1) / 15) + 0.49 * smooth((i - 21) / 9));

export function sectionArea(areas: ArrayLike<number>, port: number, index: number) {
  if (index < N_SECTIONS) return areas[index];
  if (index === N_SECTIONS) return port;
  return nasalAreas[index - N_SECTIONS - 1];
}

export function sectionName(index: number) {
  if (index < N_SECTIONS) return 'Oral ' + (index + 1);
  if (index === N_SECTIONS) return 'Nasal port';
  return 'Nasal ' + (index - N_SECTIONS);
}

export interface Orbit {yaw: number; tilt: number}
export const INITIAL_ORBIT: Orbit = {yaw: 0.62, tilt: 0.34};

/** Orthographic camera. A circular section projects to an ellipse whose
 * short axis is the radius times the tangent's depth component. */
export function projectTract(areas: ArrayLike<number>, port: number, length: number, orbit: Orbit) {
  const ca = Math.cos(orbit.yaw), sa = Math.sin(orbit.yaw);
  const cb = Math.cos(orbit.tilt), sb = Math.sin(orbit.tilt);
  const step = length / N_SECTIONS;
  const turn = (x: number, y: number) => [ca * x, sb * sa * x - cb * y, cb * sa * x + sb * y];
  return [...oral, ...nose].map(cell => {
    const [x, y, z] = turn(cell.x * step, cell.y * step);
    const [dx, dy, dz] = turn(cell.dx, cell.dy);
    const area = sectionArea(areas, port, cell.index);
    return {index: cell.index, x, y, z, angle: Math.atan2(dy, dx),
      width: Math.hypot(dx, dy) * step, depth: dz, radius: Math.sqrt(Math.max(0, area) / Math.PI)};
  }).sort((a, b) => a.z - b.z);
}
