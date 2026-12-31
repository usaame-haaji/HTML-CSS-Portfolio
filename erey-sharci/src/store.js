/** Keeps progress and choices in this browser. Never throws: private windows can refuse. */
import { cleanProgress, emptyProgress } from './cards.js';
import { TERMS } from './terms.js';

const KEY = 'erey-sharci.v1';

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return {
      language: saved.language === 'en' ? 'en' : 'so',
      direction: saved.direction === 'en' ? 'en' : 'so',
      progress: cleanProgress(saved.progress, TERMS),
    };
  } catch {
    return { language: 'so', direction: 'so', progress: emptyProgress() };
  }
}

export function save({ language, direction, progress }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ language, direction, progress }));
  } catch {
    // The page still works; progress is forgotten when it closes.
  }
}
