/** Reads and writes this browser's storage. Never throws: private windows can refuse. */
import { cleanCase } from './cases.js';

const CASES = 'galmaal.cases.v1';
const LANGUAGE = 'galmaal.language';

export function loadCases() {
  try {
    const saved = JSON.parse(localStorage.getItem(CASES));
    return Array.isArray(saved) ? saved.map((item) => cleanCase(item)) : [];
  } catch {
    return [];
  }
}

export function saveCases(cases) {
  try {
    localStorage.setItem(CASES, JSON.stringify(cases));
    return true;
  } catch {
    return false;
  }
}

export function loadLanguage() {
  try {
    return localStorage.getItem(LANGUAGE) === 'en' ? 'en' : 'so';
  } catch {
    return 'so';
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE, language);
  } catch {
    // The page still works; the choice is forgotten when it closes.
  }
}

/** look.js reads it again before the page is drawn. */
export function saveLook(look) {
  try {
    localStorage.setItem('galmaal-look', look);
  } catch {
    // Dark again next time.
  }
}
