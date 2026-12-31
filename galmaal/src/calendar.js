/** Writes an .ics file (RFC 5545) that phone and desktop calendars can open. */
import { addDays } from './dates.js';

const escape = (value) => value.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** Lines longer than 75 bytes must be folded, without cutting a character in half. */
function fold(line) {
  const encoder = new TextEncoder();
  let out = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 73) {
      out += '\r\n ';
      size = 1;
    }
    out += char;
    size += bytes;
  }
  return out;
}

const compact = (iso) => iso.replaceAll('-', '');

export function toCalendar(entries, kindName, stamp = new Date()) {
  const now = `${stamp.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const events = entries.flatMap((entry) => [
    'BEGIN:VEVENT',
    `UID:${entry.id}@galmaal`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${compact(entry.on)}`,
    `DTEND;VALUE=DATE:${compact(addDays(entry.on, 1))}`,
    `SUMMARY:${escape(`${entry.what || kindName(entry.kind)}: ${entry.case.title}`)}`,
    ...(entry.case.court ? [`LOCATION:${escape(entry.case.court)}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-P1D',
    `DESCRIPTION:${escape(entry.case.title)}`,
    'END:VALARM',
    'END:VEVENT',
  ]);
  return (
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Usaame Haaji//Galmaal//EN', ...events, 'END:VCALENDAR']
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}
