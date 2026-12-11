/** Standalone page: the development preview and the hosted web demo (not the Hermes integration). */
import React from 'react';
import {createRoot} from 'react-dom/client';
import VoiceLab from '../ui/VoiceLab';
import type {VoiceLabBridge} from '../bridge';
import {validateProject} from '../core/project';

const KEY = 'hermes-voice-lab.preview.';
// Browsers can deny storage for file URLs or in private contexts. Keep the
// instrument and file export usable even when autosave is unavailable.
const storage = (() => {
  try {
    localStorage.setItem(KEY + 'probe', '1');
    localStorage.removeItem(KEY + 'probe');
    return localStorage;
  } catch {
    return null;
  }
})();

const bridge: VoiceLabBridge = {
  kind: 'standalone',
  scopeLabel: storage ? 'Web · saved in this browser' : 'Temporary session · Save project to keep your work',
  async load() {
    const raw = storage?.getItem(KEY + 'project');
    return raw ? validateProject(JSON.parse(raw)) : null;
  },
  async save(project) {
    storage?.setItem(KEY + 'project', JSON.stringify(project));
  },
  subscribe() {
    return () => {};
  },
  storage: {
    get(key, fallback) {
      try {
        const v = storage?.getItem(KEY + key);
        return v == null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage?.setItem(KEY + key, JSON.stringify(value));
      } catch {
        // UI preferences are optional. Project save errors still reach the user.
      }
    },
  },
};

const theme = new URLSearchParams(location.search).get('theme') ?? bridge.storage.get<string | null>('theme', null) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
createRoot(document.getElementById('root')!).render(<VoiceLab bridge={bridge} />);
