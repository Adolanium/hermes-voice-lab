#!/usr/bin/env node
/** Standalone instrument for file:// use, including all artwork and workers. */
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
execFileSync(process.execPath, ['scripts/build.mjs', '--assets-only'], {stdio: 'inherit'});
const {outputFiles} = await build({
  entryPoints: ['src/dev/main.tsx'], loader: {'.webp': 'dataurl'}, bundle: true,
  format: 'iife', jsx: 'automatic', target: 'es2022', write: false, minify: true,
  define: {'process.env.NODE_ENV': '"production"'}, legalComments: 'inline',
});
const read = path => readFileSync(path, 'utf8');
const notices = ['LICENSE', 'NOTICE.md', 'assets/CMUDICT-LICENSE', 'node_modules/react/LICENSE',
  'node_modules/react-dom/LICENSE', 'node_modules/scheduler/LICENSE'].map(read).join('\n\n');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="/src/dev/theme.css">', () => '<style>' + read('src/dev/theme.css') + '</style>')
  .replace('<script type="module" src="/src/dev/main.tsx"></script>', () =>
    '<script type="text/plain" id="licenses">' + notices.replace(/<\/script/gi, '<\\/script') +
    '</script>\n<script>' + outputFiles[0].text + '</script>');
if (/ (?:src|href)="\/src\//.test(html)) throw new Error('Unbundled asset in offline page');
mkdirSync('release', {recursive: true});
writeFileSync('release/voice-lab.html', html);
console.log('release/voice-lab.html (' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB)');
