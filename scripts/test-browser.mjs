#!/usr/bin/env node
/** Exercise the shipped, single-file app with real WASM, AudioWorklets and downloads. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium, expect} from '@playwright/test';

const url = new URL('../release/voice-lab.html', import.meta.url).href;
const browser = await chromium.launch({executablePath: process.env.PWEXEC || undefined});
const errors = [];
try {
  const page = await browser.newPage({colorScheme: 'light', acceptDownloads: true});
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url())) errors.push('External request ' + request.url());
  });
  const button = name => page.getByRole('button', {name, exact: true});
  const deck = page.locator('.hvl-deck');
  const layers = deck.locator('.hvl-layer');
  const checkWidth = () => expect.poll(() => page.locator('.hvl-root').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.goto(url);
  await expect(button('Play demo')).toBeEnabled();
  for (const [width, height] of [[390, 844], [768, 1024], [1366, 768], [1440, 960]]) {
    await page.setViewportSize({width, height});
    await checkWidth();
    await expect.poll(() => page.locator('.hvl-play').evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  }
  await page.getByRole('tab', {name: 'Play', exact: true}).press('ArrowRight');
  await expect(page.getByRole('tab', {name: 'Speak'})).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', {name: 'Speak'}).press('Home');
  await button('Controls').click();
  await expect(page.locator('.hvl-controls')).toContainText('Voice quality');
  await button('Done').click();
  await button('Switch to dark theme').click();
  await expect(button('Switch to light theme')).toBeVisible();
  await page.getByTitle('/m/ as in “hum”').click();
  await expect(button('Turn audio off')).toBeVisible();
  await expect(page.locator('.hvl-now-symbol')).toHaveText('m');
  await button('Play demo').click();
  await expect(page.locator('.hvl-karaoke')).toContainText('doo');
  await page.locator('.hvl-demo').click();
  await expect(page.locator('.hvl-now-symbol')).toHaveText('m');

  await button('3D airway').click();
  const model = page.locator('.hvl-model');
  await model.locator('canvas').press('ArrowRight');
  await button('Reset 3D view').click();
  const section = page.getByRole('slider', {name: 'Airway section'});
  await section.fill('43');
  await expect(model.locator('output')).toContainText('Oral 44 · sealed');
  await section.press('ArrowRight');
  await expect(model.locator('output')).toContainText('Nasal port');
  await section.press('End');
  await expect(model.locator('output')).toContainText('Nasal 30');
  await button('Portrait').click();
  await button('C4').press('ArrowRight');
  const sharp = button('C♯4');
  await expect(sharp).toBeFocused();
  await page.keyboard.down('Space');
  await expect(sharp).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.up('Space');
  await expect(sharp).toHaveAttribute('aria-pressed', 'false');
  console.log('Responsive layouts, theme, duet, restored vowel and 3D airway passed.');

  await page.getByRole('tab', {name: 'Beat'}).click();
  await button('Play').click();
  await expect(page.locator('.hvl-demo')).toHaveText('Stop');
  await button('Use beat').click();
  await expect(button('Play demo')).toBeVisible();
  await page.getByRole('tab', {name: 'Play', exact: true}).click();
  await expect(layers).toHaveCount(1);
  await button('Overdub').click();
  // The running backing track must not trigger the tap.
  await page.waitForTimeout(400);
  await expect(deck).toContainText('Play a sound to begin recording');
  await page.keyboard.down('a');
  await expect(button('Finish')).toBeVisible();
  await page.waitForTimeout(300);
  await page.keyboard.up('a');
  await expect(layers).toHaveCount(2, {timeout: 7000});
  await button('Remove layer 1').click();
  await expect(layers).toHaveCount(1);
  await button('Undo removal').click();
  await expect(layers.first()).toContainText('92 BPM');
  await button('Mute layer 1').click();
  await page.getByRole('slider', {name: 'Layer 2 volume'}).fill('0.65');
  await button('Mute layer 2').click();
  await expect(button('Save loop WAV')).toBeDisabled();
  await button('Mute layer 2').click();
  const [download] = await Promise.all([page.waitForEvent('download'), button('Save loop WAV').click()]);
  const wav = await readFile(await download.path());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(22), 2);
  const frames = Math.round(wav.readUInt32LE(24) * 4 * 60 / 92);
  assert.equal(wav.readUInt32LE(40), 4 * frames);
  assert.equal(wav.length, 44 + 4 * frames);
  assert.ok(wav.subarray(44).some(v => v !== 0), 'solo overdub is audible');
  await button('Turn audio off').click();
  await expect(button('Start audio')).toBeVisible();
  await button('Play loop').click();
  await expect(button('Stop loop')).toBeVisible();
  await button('Clip studio').click();
  await expect(page.getByLabel('Melody', {exact: true})).toBeVisible();
  await expect(button('Play arrangement')).toBeEnabled();
  await page.getByRole('checkbox', {name: 'Export an excerpt'}).check();
  const end = page.getByLabel('Excerpt end');
  await end.fill('1');
  await end.blur();
  const [clip] = await Promise.all([page.waitForEvent('download', {timeout: 60000}), button('Export WAV').click()]);
  const excerpt = await readFile(await clip.path());
  assert.equal(excerpt.readUInt32LE(24), 48000);
  assert.equal(excerpt.length, 44 + 48000 * 4);
  await button('Back to instrument').click();
  await expect(layers).toHaveCount(2);
  await expect(button('Play loop')).toBeVisible();
  console.log('Beat timing, isolated overdub, stereo WAV, audio restart and Clip studio passed.');

  for (const i of [2, 1]) await button('Remove layer ' + i).click();
  await button('Record').click();
  await button('Cancel').click();
  await expect(layers).toHaveCount(0);
  await button('Record').click();
  await page.keyboard.down('d');
  await expect(button('Finish')).toBeVisible();
  await page.waitForTimeout(250);
  await button('Finish').click();
  await page.keyboard.up('d');
  await expect(layers).toHaveCount(1);
  await page.setViewportSize({width: 390, height: 844});
  for (const [i, key] of ['d', 'g', 'k'].entries()) {
    await button('Overdub').click();
    await page.keyboard.down(key);
    await expect(layers).toHaveCount(i + 2);
    await page.keyboard.up(key);
    await checkWidth();
  }
  await expect(button('Overdub')).toBeDisabled();
  await button('Stop loop').click();
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Storage unavailable', 'SecurityError'); },
  }));
  await page.reload();
  await expect(page.locator('footer')).toContainText('Temporary session');
  await expect(layers).toHaveCount(0);
  await expect(button('Play demo')).toBeEnabled();
  assert.deepEqual(errors, []);
  console.log('Free recording, cancellation, temporary storage and offline operation passed.');
} finally {
  await browser.close();
}
