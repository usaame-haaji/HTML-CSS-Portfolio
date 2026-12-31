/**
 * Turns a template and the answers into a finished contract. Pure functions:
 * the page draws the result, and the tests read it.
 */
import { TEMPLATES } from './templates.js';

const MONTHS = {
  so: ['Janaayo', 'Febraayo', 'Maarso', 'Abriil', 'Maajo', 'Juun', 'Luulyo', 'Agoosto', 'Sebtembar', 'Oktoobar', 'Nofembar', 'Diseembar'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

const answer = (data, key) => String(data[key] ?? '').trim();

export function formatValue(field, data, language) {
  const value = answer(data, field.key);
  if (!value) return '';
  if (field.type === 'date') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    const month = match && MONTHS[language][Number(match[2]) - 1];
    return month ? `${Number(match[3])} ${month} ${match[1]}` : '';
  }
  if (field.type === 'money') {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return '';
    return `${answer(data, 'currency') || 'USD'} ${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  }
  // The clause already ends its own sentence.
  return field.type === 'long' && field.key !== 'extra' ? value.replace(/[.\s]+$/, '') : value;
}

/** "Rent is {rent}." -> ["Rent is ", { field: "rent", value: "USD 250" }, "."] */
export function fill(sentence, fields, data, language) {
  return sentence
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) => {
      const key = /^\{(\w+)\}$/.exec(part)?.[1];
      if (!key) return part;
      const field = fields.find((candidate) => candidate.key === key);
      return { field: key, value: formatValue(field, data, language) };
    });
}

const choice = (fields, data, key) => {
  const { options } = fields.find((field) => field.key === key);
  const chosen = answer(data, key);
  return options.some(({ value }) => value === chosen) ? chosen : options[0].value;
};

export function build(type, data, language) {
  const template = TEMPLATES[type];
  const { fields } = template;
  const sentence = (text) => fill(text, fields, data, language);

  return {
    title: template.title[language],
    parties: template.parties.map((party) => ({
      role: party[language],
      name: { field: party.key, value: answer(data, party.key) },
    })),
    clauses: template.clauses
      .filter((clause) => {
        if (!clause.if) return true;
        const field = fields.find(({ key }) => key === clause.if);
        return formatValue(field, data, language) !== '';
      })
      .map((clause, index) => {
        const text = clause.choose ? clause.text[choice(fields, data, clause.choose)] : clause.text;
        return { number: index + 1, heading: clause[language], parts: sentence(text[language]) };
      }),
    signed: {
      place: { field: 'place', value: answer(data, 'place') },
      on: {
        field: 'signedOn',
        value: formatValue(fields.find(({ key }) => key === 'signedOn'), data, language),
      },
    },
  };
}

/** Fields a signed contract cannot do without and that are still empty. */
export function missing(type, data) {
  return TEMPLATES[type].fields.filter(
    (field) =>
      field.type !== 'choice' &&
      !field.optional &&
      field.key !== 'extra' &&
      formatValue(field, data, 'en') === '',
  );
}

/** Mistakes that are easy to make and hard to see in a finished contract. */
export function warnings(type, data) {
  const found = [];
  const before = (a, b) => answer(data, a) && answer(data, b) && answer(data, a) > answer(data, b);
  if (type === 'service' && before('start', 'due')) found.push('endBeforeStart');
  if (type === 'loan' && before('paidOn', 'due')) found.push('endBeforeStart');
  if (type === 'service' && Number(answer(data, 'advance')) > Number(answer(data, 'price'))) {
    found.push('advanceTooHigh');
  }
  if (type === 'rent' && Number(answer(data, 'payDay')) > 31) found.push('badPayDay');
  const [first, second] = TEMPLATES[type].parties.map(({ key }) => answer(data, key).toLowerCase());
  if (first && first === second) found.push('sameParty');
  return found;
}

const BLANK = '____________';
const flat = (part) => (typeof part === 'string' ? part : part.value || BLANK);

export function toText(contract) {
  return [
    contract.title,
    contract.parties.map(({ role, name }) => `${role}: ${flat(name)}`).join('\n'),
    ...contract.clauses.map(
      ({ number, heading, parts }) => `${number}. ${heading}\n${parts.map(flat).join('')}`,
    ),
    `${flat(contract.signed.place)}, ${flat(contract.signed.on)}`,
    contract.parties.map(({ role }) => `${role}: ${BLANK}`).join('\n'),
  ].join('\n\n');
}
