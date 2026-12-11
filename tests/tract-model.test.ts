import test from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_ORBIT, projectTract, sectionArea, sectionName} from '../src/ui/tract-model';

test('airway sections keep physical area and axial spacing as the camera rotates', () => {
  const areas = new Float32Array(44).fill(Math.PI);
  areas[43] = 0;
  for (const orbit of [INITIAL_ORBIT, {yaw: 0, tilt: 0}, {yaw: Math.PI / 2, tilt: -0.7}]) {
    const cells = projectTract(areas, 0.85, 16.5, orbit);
    assert.equal(new Set(cells.map(c => c.index)).size, 75);
    for (const [i, c] of cells.entries()) {
      assert.ok(Object.values(c).every(Number.isFinite));
      if (i) assert.ok(cells[i - 1].z <= c.z);
      assert.ok(Math.abs(Math.hypot(c.width, c.depth * 16.5 / 44) - 16.5 / 44) < 1e-7);
      assert.ok(Math.abs(c.radius ** 2 * Math.PI - sectionArea(areas, 0.85, c.index)) < 1e-7);
    }
    assert.equal(cells.find(c => c.index === 43)!.radius, 0);
  }
});

test('the nasal port can seal independently of the fixed nasal cavity', () => {
  assert.deepEqual([43, 44, 45, 74].map(sectionName), ['Oral 44', 'Nasal port', 'Nasal 1', 'Nasal 30']);
  assert.equal(sectionArea([], 0, 44), 0);
  assert.equal(sectionArea([], 1.25, 44), 1.25);
  assert.equal(sectionArea([], 0, 60), 2.6);
  assert.ok(sectionArea([], 0, 74) > 1);
});
