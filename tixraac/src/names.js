/**
 * Turns the names a person types into the two orders OSCOLA needs:
 * "Alison L Young" in a footnote, "Young AL" in a bibliography.
 */

/** Splits a multi-line field into names. Accepts "First Last" or "Last, First". */
export function parseNames(input = '') {
  return input
    .split(/\n|;/)
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map(parseName);
}

function parseName(name) {
  // The comma form lets people choose the filing name themselves. That matters
  // for Somali names, where the last word is a grandfather's name, not a surname.
  if (name.includes(',')) {
    const [last, first = ''] = name.split(',').map((part) => part.trim());
    return { first, last };
  }
  const words = name.split(' ');
  return { first: words.slice(0, -1).join(' '), last: words.at(-1) };
}

/** "Alison L" -> "AL", "AG" -> "AG", "Jean-Paul" -> "J-P". */
export function initials(first) {
  return first
    .replace(/\./g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      const alreadyInitials = /^\p{Lu}{1,3}$/u.test(word);
      if (alreadyInitials) return word;
      return word
        .split('-')
        .map((piece) => piece.charAt(0).toUpperCase())
        .join('-');
    })
    .join('');
}

const natural = ({ first, last }) => [first, last].filter(Boolean).join(' ');
const inverted = ({ first, last }) => [last, initials(first)].filter(Boolean).join(' ');
const initialsFirst = ({ first, last }) => [initials(first), last].filter(Boolean).join(' ');

/** Joins names with commas and a final "and"; four or more become "X and others". */
function join(names) {
  if (names.length > 3) return `${names[0]} and others`;
  if (names.length < 2) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

export const footnoteNames = (input) => join(parseNames(input).map(natural));

/** Only the first name is inverted: "Elliott C and F Quinn". */
export const bibliographyNames = (input) =>
  join(parseNames(input).map((name, i) => (i === 0 ? inverted(name) : initialsFirst(name))));

export const surnames = (input) => join(parseNames(input).map(({ last }) => last));
