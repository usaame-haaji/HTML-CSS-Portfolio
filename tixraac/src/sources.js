/** Every kind of source, the fields its form shows, and an example to learn from. */

const pinpoint = (hint) => ({ key: 'pinpoint', label: 'Pinpoint', hint, short: true });

export const SOURCES = {
  case: {
    label: 'Case',
    group: 'cases',
    fields: [
      { key: 'title', label: 'Case name', required: true },
      { key: 'neutral', label: 'Neutral citation', hint: 'Cases from 2001 on, like [2008] UKHL 13' },
      { key: 'report', label: 'Law report', hint: 'Like [2008] 1 AC 884' },
      { key: 'court', label: 'Court', hint: 'Only used when there is no neutral citation', short: true },
      pinpoint('Paragraph, or page for older cases'),
    ],
    example: {
      title: 'Corr v IBC Vehicles Ltd',
      neutral: '[2008] UKHL 13',
      report: '[2008] 1 AC 884',
      pinpoint: '42',
    },
  },
  act: {
    label: 'UK Act',
    group: 'legislation',
    fields: [
      { key: 'title', label: 'Short title', required: true },
      { key: 'year', label: 'Year', required: true, short: true },
      pinpoint('Like s 1(1)(c)'),
    ],
    example: { title: 'Sexual Offences Act', year: '2003', pinpoint: 's 1(1)(c)' },
  },
  foreignLaw: {
    label: 'Law from another country',
    group: 'legislation',
    note: 'OSCOLA asks you to follow the home country’s own style. This is a readable default.',
    fields: [
      { key: 'title', label: 'Title', required: true, hint: 'Include its number and year if it has them' },
      { key: 'country', label: 'Country', hint: 'Leave empty if the title already says it' },
      pinpoint('Like art 15'),
    ],
    example: {
      title: 'Provisional Constitution of the Federal Republic of Somalia 2012',
      pinpoint: 'art 15',
    },
  },
  treaty: {
    label: 'Treaty',
    group: 'treaties',
    fields: [
      { key: 'title', label: 'Treaty title', required: true },
      { key: 'adopted', label: 'Adopted on', hint: 'Like 23 May 1969' },
      { key: 'inForce', label: 'Entered into force on' },
      { key: 'series', label: 'Treaty series', hint: 'Like 1155 UNTS 331' },
      { key: 'shortTitle', label: 'Short title', hint: 'Used when you cite it again', short: true },
      pinpoint('Like art 31'),
    ],
    example: {
      title: 'Vienna Convention on the Law of Treaties',
      adopted: '23 May 1969',
      inForce: '27 January 1980',
      series: '1155 UNTS 331',
      shortTitle: 'VCLT',
      pinpoint: 'art 31',
    },
  },
  book: {
    label: 'Book',
    group: 'secondary',
    fields: [
      { key: 'authors', label: 'Authors', names: true, required: true },
      { key: 'title', label: 'Title', required: true },
      { key: 'edition', label: 'Edition', hint: 'Like 12th', short: true },
      { key: 'publisher', label: 'Publisher', required: true },
      { key: 'year', label: 'Year', required: true, short: true },
      { key: 'edited', label: 'These people edited the book', checkbox: true },
      pinpoint('Page, or para 2.87'),
    ],
    example: {
      authors: 'Catherine Elliott\nFrances Quinn',
      title: 'Contract Law',
      edition: '12th',
      publisher: 'Pearson',
      year: '2020',
      pinpoint: '87',
    },
  },
  chapter: {
    label: 'Chapter in a book',
    group: 'secondary',
    fields: [
      { key: 'authors', label: 'Chapter authors', names: true, required: true },
      { key: 'title', label: 'Chapter title', required: true },
      { key: 'editors', label: 'Book editors', names: true, required: true },
      { key: 'book', label: 'Book title', required: true },
      { key: 'publisher', label: 'Publisher', required: true },
      { key: 'year', label: 'Year', required: true, short: true },
      pinpoint('Page'),
    ],
    example: {
      authors: 'John Cartwright',
      title: 'The Fiction of the “Reasonable Man”',
      editors: 'AG Castermans\nand others',
      book: 'Ex Libris Hans Nieuwenhuis',
      publisher: 'Kluwer',
      year: '2009',
    },
  },
  article: {
    label: 'Journal article',
    group: 'secondary',
    fields: [
      { key: 'authors', label: 'Authors', names: true, required: true },
      { key: 'title', label: 'Article title', required: true },
      { key: 'year', label: 'Year', required: true, short: true },
      { key: 'volume', label: 'Volume', hint: 'Leave empty if the year is the volume', short: true },
      { key: 'journal', label: 'Journal', required: true, hint: 'Like MLR' },
      { key: 'firstPage', label: 'First page', required: true, short: true },
      pinpoint('Page'),
    ],
    example: {
      authors: 'Alison L Young',
      title: 'In Defence of Due Deference',
      year: '2009',
      volume: '72',
      journal: 'MLR',
      firstPage: '554',
      pinpoint: '560',
    },
  },
  website: {
    label: 'Website',
    group: 'secondary',
    fields: [
      { key: 'authors', label: 'Authors', names: true },
      { key: 'title', label: 'Page title', required: true },
      { key: 'site', label: 'Website name', required: true },
      { key: 'date', label: 'Published on', hint: 'Like 17 March 2015' },
      { key: 'url', label: 'Link', required: true, hint: 'A DOI or permanent link is best' },
      { key: 'accessed', label: 'Accessed on', hint: 'Not needed for a DOI or permanent link' },
    ],
    example: {
      authors: 'Cyclefree',
      title: 'Is This Really Necessary, Minister?',
      site: 'Legal Feminist',
      date: '27 April 2023',
      url: 'https://www.legalfeminist.org.uk',
      accessed: '2 June 2026',
    },
  },
  thesis: {
    label: 'Thesis',
    group: 'secondary',
    fields: [
      { key: 'authors', label: 'Author', names: true, required: true },
      { key: 'title', label: 'Title', required: true },
      { key: 'degree', label: 'Type of thesis', required: true, hint: 'Like LLB thesis' },
      { key: 'university', label: 'University', required: true },
      { key: 'year', label: 'Year', required: true, short: true },
      pinpoint('Page'),
    ],
    example: {
      authors: 'Javan Herberg',
      title: 'Injunctive Relief for Wrongful Termination of Employment',
      degree: 'DPhil thesis',
      university: 'University of Oxford',
      year: '1989',
    },
  },
  ai: {
    label: 'AI answer',
    group: 'secondary',
    note: 'Check your faculty’s rules on AI before you rely on one.',
    fields: [
      { key: 'tool', label: 'Tool', required: true },
      { key: 'prompt', label: 'What you asked', required: true },
      { key: 'developer', label: 'Company', required: true },
      { key: 'date', label: 'Date of the answer', required: true },
    ],
    example: {
      tool: 'ChatGPT',
      prompt: 'Explain how a contract is formed',
      developer: 'OpenAI',
      date: '21 May 2026',
    },
  },
};

export const GROUPS = {
  cases: 'Table of cases',
  legislation: 'Table of legislation',
  treaties: 'Table of treaties',
  secondary: 'Bibliography',
};

/** The labels of required fields that are still empty. */
export function missingFields(type, data) {
  return SOURCES[type].fields
    .filter((field) => field.required && !String(data[field.key] ?? '').trim())
    .map((field) => field.label);
}
