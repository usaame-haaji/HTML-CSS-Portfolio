/** Cases and their dates: plain data in, plain data out. */
import { daysBetween, isDate } from './dates.js';

export const STAGES = ['open', 'court', 'judgment', 'appeal', 'closed'];
export const KINDS = ['hearing', 'filing', 'meeting', 'other'];

const text = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Makes a safe case out of anything, so an imported file cannot break the app. */
export function cleanCase(raw, newId = () => crypto.randomUUID()) {
  return {
    id: text(raw?.id) || newId(),
    number: text(raw?.number),
    title: text(raw?.title),
    client: text(raw?.client),
    court: text(raw?.court),
    stage: STAGES.includes(raw?.stage) ? raw.stage : 'open',
    notes: text(raw?.notes, 5000),
    dates: (Array.isArray(raw?.dates) ? raw.dates : [])
      .filter((entry) => isDate(entry?.on))
      .map((entry) => ({
        id: text(entry.id) || newId(),
        on: entry.on,
        kind: KINDS.includes(entry.kind) ? entry.kind : 'other',
        what: text(entry.what),
        done: entry.done === true,
      })),
  };
}

/** Every date still to do in cases that are not closed, soonest first. */
export function agenda(cases, now) {
  return cases
    .filter((item) => item.stage !== 'closed')
    .flatMap((item) =>
      item.dates
        .filter((entry) => !entry.done)
        .map((entry) => ({ ...entry, case: item, daysLeft: daysBetween(now, entry.on) })),
    )
    .sort((a, b) => a.on.localeCompare(b.on) || a.case.title.localeCompare(b.case.title));
}

/** Cases with the nearest date come first, then cases without one, then closed. */
export function sortCases(cases, now) {
  const rank = (item) => {
    if (item.stage === 'closed') return Infinity;
    const [next] = agenda([item], now);
    return next ? next.daysLeft : 1e6;
  };
  return [...cases].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    return x === y ? a.title.localeCompare(b.title) : x - y;
  });
}

export function search(cases, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return cases.filter((item) => {
    const haystack = [item.number, item.title, item.client, item.court, item.notes].join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** Reads a backup file. Throws when it is not one. */
export function parseBackup(json) {
  const data = JSON.parse(json);
  if (data?.app !== 'galmaal' || !Array.isArray(data.cases)) throw new Error('Not a Galmaal backup');
  return data.cases.map((item) => cleanCase(item)).filter((item) => item.title);
}

export const makeBackup = (cases) => JSON.stringify({ app: 'galmaal', version: 1, cases }, null, 2);

/** An imported case replaces the one with the same id. */
export function merge(current, incoming) {
  const byId = new Map(current.map((item) => [item.id, item]));
  incoming.forEach((item) => byId.set(item.id, item));
  return [...byId.values()];
}
