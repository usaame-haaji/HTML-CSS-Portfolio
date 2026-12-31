/** The saved sources. They live in this browser only. */
import { GROUPS, SOURCES } from './sources.js';
import { bibliography, toText } from './format.js';

const KEY = 'tixraac.sources.v1';

export function load(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((item) => item?.type in SOURCES) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to store, so the page can say so. */
export function save(items, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

const sortKey = (item) =>
  toText(bibliography(item.type, item.data)).replace(/^(the|a|an)\s+|[‘“"']/gi, '');

/** Groups in OSCOLA order, each sorted alphabetically, empty groups left out. */
export function grouped(items) {
  return Object.entries(GROUPS)
    .map(([key, title]) => ({
      title,
      items: items
        .filter((item) => SOURCES[item.type].group === key)
        .sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en', { sensitivity: 'base' })),
    }))
    .filter((group) => group.items.length);
}

export const asText = (items) =>
  grouped(items)
    .map(
      ({ title, items: list }) =>
        `${title}\n\n${list.map((item) => toText(bibliography(item.type, item.data))).join('\n')}`,
    )
    .join('\n\n');
