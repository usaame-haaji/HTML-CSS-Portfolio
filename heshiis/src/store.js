/** Keeps the draft in this browser. Never throws: private windows can refuse. */
const KEY = 'heshiis.v1';

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    const pick = (value, allowed) => (allowed.includes(value) ? value : 'so');
    return {
      language: pick(saved.language, ['so', 'en']),
      view: pick(saved.view, ['so', 'en', 'both']),
      type: saved.type ?? 'rent',
      drafts: typeof saved.drafts === 'object' && saved.drafts ? saved.drafts : {},
    };
  } catch {
    return {};
  }
}

export function save({ language, view, type, drafts }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ language, view, type, drafts }));
  } catch {
    // The page still works; the draft is forgotten when it closes.
  }
}
