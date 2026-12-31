/**
 * The OSCOLA 5 rules. Everything here is a pure function.
 *
 * A citation is a list of runs: { text, italic?, field? }. Keeping `field` on
 * each run is what lets the page highlight the part you are typing.
 */
import { footnoteNames, bibliographyNames, surnames } from './names.js';
import { SOURCES } from './sources.js';

const plain = (text, field) => ({ text, field });
const italic = (text, field) => ({ text, field, italic: true });

/** Drops the whole group unless its first value is filled in. */
const when = (value, ...runs) => (value ? runs : []);

/** Trims every value and gives each field of the type at least an empty string. */
const clean = (type, data) =>
  Object.fromEntries(
    SOURCES[type].fields.map(({ key }) => {
      const value = data[key] ?? '';
      return [key, typeof value === 'string' ? value.trim() : value];
    }),
  );

const people = (value, inBibliography) =>
  inBibliography ? bibliographyNames(value) : footnoteNames(value);

const editorMark = (value) => {
  const several = value.split(/\n|;/).filter((name) => name.trim()).length > 1;
  return several ? '(eds)' : '(ed)';
};

/** "AG Castermans" + "and others" on its own line is how people type a long list. */
function editorNames(value) {
  const lines = value.split(/\n|;/).map((line) => line.trim()).filter(Boolean);
  if (lines.at(-1)?.toLowerCase() === 'and others') {
    return `${footnoteNames(lines[0])} and others`;
  }
  return footnoteNames(value);
}

const spacedPinpoint = (d, bib) => (bib ? [] : when(d.pinpoint, plain(' '), plain(d.pinpoint, 'pinpoint')));
const commaPinpoint = (d, bib) => (bib ? [] : when(d.pinpoint, plain(', '), plain(d.pinpoint, 'pinpoint')));

function casePinpoint(d) {
  if (!d.pinpoint) return [];
  const isParagraph = d.neutral && /^\d+([–-]\d+)?$/.test(d.pinpoint);
  if (isParagraph) {
    const text = d.pinpoint.split(/[–-]/).map((n) => `[${n}]`).join('–');
    return [plain(' '), plain(text, 'pinpoint')];
  }
  // After a court in brackets the page follows a space, otherwise a comma.
  return d.court || d.neutral ? spacedPinpoint(d) : commaPinpoint(d);
}

const FORMATTERS = {
  case: (d, bib) => [
    bib ? plain(d.title, 'title') : italic(d.title, 'title'),
    ...when(d.neutral, plain(' '), plain(d.neutral, 'neutral')),
    ...when(d.report, plain(d.neutral ? ', ' : ' '), plain(d.report, 'report')),
    ...(d.neutral ? [] : when(d.court, plain(' ('), plain(d.court, 'court'), plain(')'))),
    ...(bib ? [] : casePinpoint(d)),
  ],

  act: (d, bib) => [
    plain(d.title, 'title'),
    ...when(d.year, plain(' '), plain(d.year, 'year')),
    ...commaPinpoint(d, bib),
  ],

  foreignLaw: (d, bib) => [
    plain(d.title, 'title'),
    ...when(d.country, plain(' ('), plain(d.country, 'country'), plain(')')),
    ...commaPinpoint(d, bib),
  ],

  treaty: (d, bib) => {
    const dates = [
      ...when(d.adopted, plain('adopted '), plain(d.adopted, 'adopted')),
      ...when(d.adopted && d.inForce, plain(', ')),
      ...when(d.inForce, plain('entered into force '), plain(d.inForce, 'inForce')),
    ];
    return [
      plain(d.title, 'title'),
      ...when(dates.length, plain(' ('), ...dates, plain(')')),
      ...when(d.series, plain(' '), plain(d.series, 'series')),
      ...(bib ? [] : when(d.shortTitle, plain(' (‘'), plain(d.shortTitle, 'shortTitle'), plain('’)'))),
      ...spacedPinpoint(d, bib),
    ];
  },

  book: (d, bib) => [
    ...when(d.authors, plain(people(d.authors, bib), 'authors')),
    ...when(d.edited && d.authors, plain(' '), plain(editorMark(d.authors), 'edited')),
    ...when(d.authors, plain(', ')),
    italic(d.title, 'title'),
    ...publication(d),
    ...spacedPinpoint(d, bib),
  ],

  chapter: (d, bib) => [
    ...when(d.authors, plain(people(d.authors, bib), 'authors'), plain(', ')),
    ...quoted(d.title, 'title'),
    ...when(
      d.editors,
      plain(' in '),
      plain(editorNames(d.editors), 'editors'),
      plain(` ${editorMark(d.editors)}, `),
    ),
    ...when(d.book, plain(d.editors ? '' : ' in '), italic(d.book, 'book')),
    ...publication(d),
    ...spacedPinpoint(d, bib),
  ],

  article: (d, bib) => [
    ...when(d.authors, plain(people(d.authors, bib), 'authors'), plain(', ')),
    ...quoted(d.title, 'title'),
    // Square brackets when the year finds the volume, round when a number does.
    ...when(d.year, plain(d.volume ? ' (' : ' ['), plain(d.year, 'year'), plain(d.volume ? ')' : ']')),
    ...when(d.volume, plain(' '), plain(d.volume, 'volume')),
    ...when(d.journal, plain(' '), plain(d.journal, 'journal')),
    ...when(d.firstPage, plain(' '), plain(d.firstPage, 'firstPage')),
    ...commaPinpoint(d, bib),
  ],

  website: (d, bib) => {
    const isDoi = /^(doi:|10\.\d{4,}\/)/i.test(d.url);
    const isPermanent = isDoi || /\b(doi\.org|perma\.cc)\//i.test(d.url);
    return [
      ...when(d.authors, plain(people(d.authors, bib), 'authors'), plain(', ')),
      ...quoted(d.title, 'title'),
      ...when(
        d.site,
        plain(' ('),
        italic(d.site, 'site'),
        ...when(d.date, plain(', '), plain(d.date, 'date')),
        plain(')'),
      ),
      ...when(
        d.url,
        plain(' '),
        isDoi ? plain(`DOI: ${d.url.replace(/^doi:\s*/i, '')}`, 'url') : plain(`<${d.url}>`, 'url'),
      ),
      ...(isPermanent ? [] : when(d.accessed, plain(' accessed '), plain(d.accessed, 'accessed'))),
    ];
  },

  thesis: (d, bib) => {
    const where = [
      ...when(d.degree, plain(d.degree, 'degree')),
      ...when(d.degree && d.university, plain(', ')),
      ...when(d.university, plain(d.university, 'university')),
      ...when(d.year, plain(d.degree || d.university ? ' ' : ''), plain(d.year, 'year')),
    ];
    return [
      ...when(d.authors, plain(people(d.authors, bib), 'authors'), plain(', ')),
      italic(d.title, 'title'),
      ...when(where.length, plain(' ('), ...where, plain(')')),
      ...spacedPinpoint(d, bib),
    ];
  },

  ai: (d) => [
    plain(d.tool, 'tool'),
    ...when(d.prompt, plain(', response to ‘'), plain(d.prompt, 'prompt'), plain('’')),
    ...when(d.developer, plain(', '), plain(d.developer, 'developer')),
    ...when(d.date, plain(' ('), plain(d.date, 'date'), plain(')')),
  ],
};

function quoted(title, field) {
  return when(title, plain('‘'), plain(title, field), plain('’'));
}

function publication(d) {
  const inside = [
    ...when(d.edition, plain(`${(d.edition ?? '').replace(/\s*(edn|edition)\.?$/i, '')} edn`, 'edition')),
    ...when(d.edition && (d.publisher || d.year), plain(', ')),
    ...when(d.publisher, plain(d.publisher, 'publisher')),
    ...when(d.year, plain(d.publisher ? ' ' : ''), plain(d.year, 'year')),
  ];
  return when(inside.length, plain(' ('), ...inside, plain(')'));
}

/** Removes empty runs, and the double space left where a field is still empty. */
function tidy(runs) {
  const kept = [];
  for (const run of runs) {
    const doubled = kept.at(-1)?.text.endsWith(' ') && run.text?.startsWith(' ');
    const text = doubled ? run.text.trimStart() : run.text;
    if (text) kept.push({ ...run, text });
  }
  return kept;
}

/** A footnote always ends with a full stop. */
export function footnote(type, data) {
  const runs = tidy(FORMATTERS[type](clean(type, data), false));
  if (!runs.length) return [];
  return /[.]$/.test(runs.at(-1).text) ? runs : [...runs, plain('.')];
}

/** A bibliography entry drops the pinpoint and the full stop. */
export function bibliography(type, data) {
  return tidy(FORMATTERS[type](clean(type, data), true));
}

/**
 * The short form for citing a source again. OSCOLA 5 removed "ibid", so every
 * repeat points back to the first footnote. Legislation needs no pointer.
 */
export function citeAgain(type, data, firstNote) {
  const d = clean(type, data);
  const pointer = plain(` (n ${firstNote || '…'})`);

  if (type === 'act' || type === 'foreignLaw') return footnote(type, d);
  if (type === 'case') {
    const [firstParty] = d.title.split(' v ');
    return [italic(firstParty), pointer, ...casePinpoint({ ...d, court: 'set' }), plain('.')];
  }
  if (type === 'treaty') {
    return [plain(d.shortTitle || d.title), pointer, ...spacedPinpoint(d), plain('.')];
  }
  const name = type === 'ai' ? d.tool : surnames(d.authors) || `‘${d.title}’`;
  return [plain(name), pointer, ...spacedPinpoint(d), plain('.')];
}

export const toText = (runs) => runs.map((run) => run.text).join('');

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (text) => text.replace(/[&<>"]/g, (char) => ESCAPES[char]);

/** HTML for the page, with `active` marking the field being typed in. */
export const toHtml = (runs, active) =>
  runs
    .map(({ text, italic: slanted, field }) => {
      const html = slanted ? `<i>${escape(text)}</i>` : escape(text);
      return field && field === active ? `<mark>${html}</mark>` : html;
    })
    .join('');
