import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {decodeLexicon} from '../src/core/text';
import {newProject} from '../src/core/project';
import {audition} from '../src/performance/audition';

test('the demo fits one lyric to each lead note and leaves the project untouched', () => {
  const project = newProject();
  const before = structuredClone(project);
  const lexicon = decodeLexicon(gunzipSync(readFileSync('assets/lexicon.txt.gz')).toString());
  const duet = audition(project.voice, lexicon);
  assert.deepEqual(project, before);
  assert.equal(duet.score.length, duet.second!.score.length);
  assert.ok(duet.second!.score.events.length > 0);
  assert.equal(duet.cues!.length, 18);
  assert.equal(duet.cues!.map(c => c.text).join(' '),
    'doo bee doo bee bop moon shines so bright sing me a tune in the pale moon light');
});
