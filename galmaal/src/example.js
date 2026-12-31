/** Invented cases, dated around today so the example always looks alive. */
import { addDays } from './dates.js';
import { cleanCase } from './cases.js';

export const exampleCases = (now) =>
  [
    {
      number: 'TS/014',
      title: 'Hodan v Shirkadda Dhismaha',
      client: 'Hodan (tusaale)',
      court: 'Maxkamadda Gobolka',
      stage: 'court',
      notes: 'Qandaraas dhismo oo aan la dhammaystirin.',
      dates: [
        { on: addDays(now, 1), kind: 'hearing', what: 'Dhageysiga koowaad' },
        { on: addDays(now, 12), kind: 'filing', what: 'Caddaymaha qoran' },
      ],
    },
    {
      number: 'TS/021',
      title: 'Muranka dhulka Xaafadda Waaberi',
      client: 'Qoyska Cali (tusaale)',
      court: 'Maxkamadda Racfaanka',
      stage: 'appeal',
      dates: [{ on: addDays(now, -2), kind: 'filing', what: 'Codsiga racfaanka' }],
    },
    {
      number: 'TS/030',
      title: 'Heshiiska kirada dukaanka',
      client: 'Faadumo (tusaale)',
      stage: 'open',
      dates: [{ on: addDays(now, 5), kind: 'meeting', what: 'Kulanka macmiilka' }],
    },
    { number: 'TS/006', title: 'Magdhowga shilka gaariga', client: 'Nuur (tusaale)', stage: 'closed' },
  ].map((item) => cleanCase(item));
