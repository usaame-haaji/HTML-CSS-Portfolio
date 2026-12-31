/**
 * Flashcard scheduling, known as the Leitner system.
 *
 * Every word has a level from 0 (new) to 5 (learned), one for each point of the
 * star. Knowing a word moves it up and hides it for longer. Forgetting it sends
 * it back to level 1, to be asked again today.
 */
export const TOP_LEVEL = 5;
const WAIT_DAYS = [0, 1, 3, 7, 16, 35];
const NEW_PER_DAY = 10;

/** Days are whole numbers, counted in the person's own time zone. */
export const dayNumber = (now = new Date()) =>
  Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);

export const levelOf = (progress, id) => progress.words[id]?.level ?? 0;

export function answer(progress, id, knewIt, day) {
  const before = progress.words[id];
  const level = knewIt ? Math.min((before?.level ?? 0) + 1, TOP_LEVEL) : 1;
  const startedToday = progress.day === day ? progress.started : 0;
  return {
    day,
    started: startedToday + (before ? 0 : 1),
    words: { ...progress.words, [id]: { level, due: knewIt ? day + WAIT_DAYS[level] : day } },
  };
}

/**
 * Today's cards: words that are due, oldest first, then new ones up to the daily
 * limit. `last` is the card just shown, which goes to the back so a forgotten
 * word does not come straight back.
 */
export function queue(terms, progress, day, last = null) {
  const due = terms
    .filter(({ id }) => progress.words[id] && progress.words[id].due <= day)
    .sort((a, b) => progress.words[a.id].due - progress.words[b.id].due);
  const started = progress.day === day ? progress.started : 0;
  const fresh = terms.filter(({ id }) => !progress.words[id]).slice(0, Math.max(0, NEW_PER_DAY - started));
  const cards = [...due, ...fresh];
  return [...cards.filter(({ id }) => id !== last), ...cards.filter(({ id }) => id === last)];
}

export const emptyProgress = () => ({ day: 0, started: 0, words: {} });

/** Keeps only what is valid, so an old or edited save cannot break the cards. */
export function cleanProgress(raw, terms) {
  const known = new Set(terms.map(({ id }) => id));
  const words = Object.entries(raw?.words ?? {}).filter(
    ([id, word]) =>
      known.has(id) && Number.isInteger(word?.level) && word.level >= 1 && word.level <= TOP_LEVEL && Number.isInteger(word.due),
  );
  return {
    day: Number.isInteger(raw?.day) ? raw.day : 0,
    started: Number.isInteger(raw?.started) ? raw.started : 0,
    words: Object.fromEntries(words),
  };
}
