/**
 * The contracts. A clause is a sentence with {fields} in it, once in Somali and
 * once in English. `if` names a field: the clause is left out while it is empty.
 *
 * To add a contract, add an entry here. The tests check that both languages use
 * the same fields and that every field exists.
 */

const person = (key, so, en) => ({ key, type: 'text', so, en, wide: true });

const shared = {
  place: { key: 'place', type: 'text', so: 'Goobta saxiixa', en: 'Signed in' },
  signedOn: { key: 'signedOn', type: 'date', so: 'Taariikhda saxiixa', en: 'Signed on' },
  currency: {
    key: 'currency',
    type: 'choice',
    so: 'Lacagta',
    en: 'Currency',
    options: [
      { value: 'USD', so: 'Doolar (USD)', en: 'US dollar (USD)' },
      { value: 'SOS', so: 'Shilin Soomaali (SOS)', en: 'Somali shilling (SOS)' },
    ],
  },
  disputes: {
    key: 'disputes',
    type: 'choice',
    so: 'Haddii muran yimaado',
    en: 'If there is a dispute',
    wide: true,
    options: [
      { value: 'elders', so: 'Odayaal, kadib maxkamad', en: 'Elders, then court' },
      { value: 'arbitration', so: 'Garqaad madax-bannaan', en: 'Independent arbitrator' },
      { value: 'court', so: 'Maxkamad', en: 'Court' },
    ],
  },
  extra: {
    key: 'extra',
    type: 'long',
    so: 'Shuruud dheeraad ah',
    en: 'Another condition',
    wide: true,
  },
};

const disputes = {
  so: 'Muranka',
  en: 'Disputes',
  choose: 'disputes',
  text: {
    elders: {
      so: 'Haddii muran yimaado, labada dhinac waxay marka hore isku dayayaan inay ku xalliyaan odayaal ay labaduba ku heshiiyeen. Haddii taasi guuldarreysato, dhinac kasta wuxuu dacwad geyn karaa maxkamadda awoodda u leh.',
      en: 'If there is a dispute, the parties will first try to settle it through elders they both accept. If that fails, either party may take it to the court that has jurisdiction.',
    },
    arbitration: {
      so: 'Muran kasta waxaa go’aaminaya garqaade madax-bannaan oo labada dhinac ay ku heshiiyeen, go’aankiisuna waa mid ku waajib ah labadaba.',
      en: 'Any dispute will be decided by an independent arbitrator chosen by both parties, and the decision binds them both.',
    },
    court: {
      so: 'Muran kasta waxaa go’aaminaysa maxkamadda awoodda u leh.',
      en: 'Any dispute will be decided by the court that has jurisdiction.',
    },
  },
};

const changes = {
  so: 'Wax ka beddelka',
  en: 'Changes',
  text: {
    so: 'Heshiiskan waxaa lagu beddeli karaa oo keliya qoraal ay labada dhinac saxiixeen.',
    en: 'This agreement can only be changed in writing signed by both parties.',
  },
};

const extra = {
  so: 'Shuruud dheeraad ah',
  en: 'Additional condition',
  if: 'extra',
  text: { so: '{extra}', en: '{extra}' },
};

export const TEMPLATES = {
  rent: {
    name: { so: 'Kiro', en: 'Rent' },
    title: { so: 'Heshiiska kirada', en: 'Rental agreement' },
    parties: [
      { key: 'landlord', so: 'Kireeyaha', en: 'Landlord' },
      { key: 'tenant', so: 'Kireystaha', en: 'Tenant' },
    ],
    fields: [
      person('landlord', 'Magaca kireeyaha', 'Landlord’s name'),
      person('tenant', 'Magaca kireystaha', 'Tenant’s name'),
      { key: 'property', type: 'text', so: 'Waxa la kireynayo', en: 'What is rented', wide: true },
      { key: 'address', type: 'text', so: 'Cinwaanka', en: 'Address', wide: true },
      { key: 'start', type: 'date', so: 'Ka bilaabmaysa', en: 'Starts on' },
      { key: 'months', type: 'number', so: 'Immisa bilood', en: 'How many months' },
      shared.currency,
      { key: 'rent', type: 'money', so: 'Kirada bishii', en: 'Monthly rent' },
      { key: 'payDay', type: 'number', max: 31, so: 'Maalinta bixinta', en: 'Pay by day of month' },
      { key: 'deposit', type: 'money', optional: true, so: 'Dhigaal dammaanad ah', en: 'Security deposit' },
      { key: 'notice', type: 'number', so: 'Maalmaha ogeysiiska', en: 'Days of notice' },
      shared.disputes,
      shared.extra,
      shared.place,
      shared.signedOn,
    ],
    clauses: [
      {
        so: 'Hantida',
        en: 'The property',
        text: {
          so: 'Kireeyuhu wuxuu kireystaha ka kireynayaa {property}, oo ku taal {address}.',
          en: 'The landlord rents to the tenant {property}, located at {address}.',
        },
      },
      {
        so: 'Muddada',
        en: 'Length',
        text: {
          so: 'Kiradu waxay bilaabmaysaa {start}, waxayna soconaysaa {months} bilood.',
          en: 'The rental starts on {start} and lasts {months} months.',
        },
      },
      {
        so: 'Kirada',
        en: 'Rent',
        text: {
          so: 'Kireystuhu wuxuu bil kasta bixinayaa {rent}, ugu dambayn maalinta {payDay} ee bisha.',
          en: 'The tenant pays {rent} every month, no later than day {payDay} of the month.',
        },
      },
      {
        so: 'Dhigaalka',
        en: 'Deposit',
        if: 'deposit',
        text: {
          so: 'Kireystuhu wuxuu dhigayaa dhigaal dammaanad ah oo dhan {deposit}. Kireeyuhu wuu soo celinayaa marka kiradu dhammaato, wuxuuna ka jari karaa oo keliya kiro aan la bixin ama kharashka burbur uu kireystuhu geystay.',
          en: 'The tenant pays a security deposit of {deposit}. The landlord returns it when the rental ends, and may only keep back unpaid rent or the cost of damage the tenant caused.',
        },
      },
      {
        so: 'Isticmaalka iyo dayactirka',
        en: 'Use and repairs',
        text: {
          so: 'Kireystuhu si fiican buu hantida u ilaalinayaa, cid kalena kama sii kireyn karo ogolaansho qoran la’aantiis. Kireeyuhu wuxuu mas’uul ka yahay dayactirka dhismaha.',
          en: 'The tenant takes good care of the property and may not rent it to anyone else without written permission. The landlord is responsible for repairs to the building.',
        },
      },
      {
        so: 'Joojinta',
        en: 'Ending early',
        text: {
          so: 'Dhinac kasta wuxuu heshiiska ku joojin karaa ogeysiis qoran oo {notice} maalmood ah.',
          en: 'Either party may end this agreement by giving {notice} days’ written notice.',
        },
      },
      extra,
      changes,
      disputes,
    ],
    example: {
      landlord: 'Cabdi Maxamed Nuur',
      tenant: 'Hodan Cali Warsame',
      property: 'dukaan hal qol ah',
      address: 'Degmada Hodan, Muqdisho',
      start: '2027-02-01',
      months: '12',
      currency: 'USD',
      rent: '250',
      payDay: '5',
      deposit: '500',
      notice: '30',
      disputes: 'elders',
      place: 'Muqdisho',
      signedOn: '2027-01-20',
    },
  },

  service: {
    name: { so: 'Adeeg', en: 'Service' },
    title: { so: 'Heshiiska adeegga', en: 'Service agreement' },
    parties: [
      { key: 'client', so: 'Macmiilka', en: 'Client' },
      { key: 'provider', so: 'Adeeg-bixiyaha', en: 'Service provider' },
    ],
    fields: [
      person('client', 'Magaca macmiilka', 'Client’s name'),
      person('provider', 'Magaca adeeg-bixiyaha', 'Service provider’s name'),
      { key: 'work', type: 'long', so: 'Shaqada la qabanayo', en: 'The work', wide: true },
      { key: 'start', type: 'date', so: 'Bilowga', en: 'Starts on' },
      { key: 'due', type: 'date', so: 'Dhammaadka', en: 'Finished by' },
      shared.currency,
      { key: 'price', type: 'money', so: 'Qiimaha guud', en: 'Total price' },
      { key: 'advance', type: 'money', optional: true, so: 'Hormaris', en: 'Paid in advance' },
      { key: 'fixes', type: 'number', so: 'Maalmaha saxidda', en: 'Days to fix faults' },
      shared.disputes,
      shared.extra,
      shared.place,
      shared.signedOn,
    ],
    clauses: [
      {
        so: 'Shaqada',
        en: 'The work',
        text: {
          so: 'Adeeg-bixiyuhu wuxuu macmiilka u qabanayaa shaqadan: {work}.',
          en: 'The service provider will do this work for the client: {work}.',
        },
      },
      {
        so: 'Waqtiga',
        en: 'Timing',
        text: {
          so: 'Shaqadu waxay bilaabmaysaa {start}, waxaana la dhammaynayaa ugu dambayn {due}.',
          en: 'The work starts on {start} and will be finished by {due}.',
        },
      },
      {
        so: 'Qiimaha',
        en: 'Price',
        text: {
          so: 'Macmiilku wuxuu shaqada ku bixinayaa {price}, marka la dhammeeyo oo uu aqbalo.',
          en: 'The client pays {price} for the work, once it is finished and accepted.',
        },
      },
      {
        so: 'Hormariska',
        en: 'Advance',
        if: 'advance',
        text: {
          so: 'Qiimahaas waxaa ka mid ah {advance} oo la bixinayo ka hor inta aan shaqadu bilaabmin.',
          en: 'Of that price, {advance} is paid before the work begins.',
        },
      },
      {
        so: 'Saxidda',
        en: 'Fixing faults',
        text: {
          so: 'Haddii shaqadu cilad leedahay, adeeg-bixiyuhu lacag la’aan ayuu ku saxayaa {fixes} maalmood gudahood marka loo sheego.',
          en: 'If the work has a fault, the service provider fixes it free of charge within {fixes} days of being told.',
        },
      },
      {
        so: 'Lahaanshaha iyo sirta',
        en: 'Ownership and confidentiality',
        text: {
          so: 'Shaqada waxaa iska leh macmiilka marka uu qiimaha oo dhan bixiyo. Labada dhinac midna xogta gaarka ah ee kan kale lama wadaagi karo cid kale.',
          en: 'The client owns the work once the full price is paid. Neither party may share the other’s private information with anyone else.',
        },
      },
      extra,
      changes,
      disputes,
    ],
    example: {
      client: 'Dukaanka Barwaaqo',
      provider: 'Usaame Haaji',
      work: 'website leh shan bog, oo ku shaqeeya telefoonka iyo kombiyuutarka',
      start: '2027-02-01',
      due: '2027-03-15',
      currency: 'USD',
      price: '600',
      advance: '200',
      fixes: '14',
      disputes: 'arbitration',
      place: 'Muqdisho',
      signedOn: '2027-01-25',
    },
  },

  loan: {
    name: { so: 'Amaah', en: 'Loan' },
    title: { so: 'Heshiiska amaahda', en: 'Loan agreement' },
    parties: [
      { key: 'lender', so: 'Amaah-bixiyaha', en: 'Lender' },
      { key: 'borrower', so: 'Amaah-qaataha', en: 'Borrower' },
    ],
    fields: [
      person('lender', 'Magaca amaah-bixiyaha', 'Lender’s name'),
      person('borrower', 'Magaca amaah-qaataha', 'Borrower’s name'),
      shared.currency,
      { key: 'amount', type: 'money', so: 'Lacagta la amaahday', en: 'Amount lent' },
      { key: 'paidOn', type: 'date', so: 'La bixiyay', en: 'Handed over on' },
      { key: 'due', type: 'date', so: 'La soo celinayo', en: 'Repaid by' },
      { key: 'instalment', type: 'money', optional: true, so: 'Qayb bishii', en: 'Monthly instalment' },
      { key: 'guarantor', type: 'text', optional: true, so: 'Dammiinka', en: 'Guarantor', wide: true },
      shared.disputes,
      shared.extra,
      shared.place,
      shared.signedOn,
    ],
    clauses: [
      {
        so: 'Amaahda',
        en: 'The loan',
        text: {
          so: 'Amaah-bixiyuhu wuxuu amaah-qaataha siiyay {amount} taariikhda {paidOn}, amaah-qaatuhuna wuu qirayaa inuu helay.',
          en: 'The lender gave the borrower {amount} on {paidOn}, and the borrower confirms receiving it.',
        },
      },
      {
        so: 'Dulsaar la’aan',
        en: 'No interest',
        text: {
          so: 'Amaahdu dulsaar ma laha. Amaah-qaatuhu wuxuu soo celinayaa lacagta uu qaatay oo keliya.',
          en: 'The loan carries no interest. The borrower repays only the amount received.',
        },
      },
      {
        so: 'Soo celinta',
        en: 'Repayment',
        text: {
          so: 'Lacagta oo dhan waxaa la soo celinayaa ugu dambayn {due}.',
          en: 'The full amount is repaid no later than {due}.',
        },
      },
      {
        so: 'Qaybaha',
        en: 'Instalments',
        if: 'instalment',
        text: {
          so: 'Amaah-qaatuhu wuxuu bil kasta bixinayaa {instalment} ilaa amaahdu ka dhammaato.',
          en: 'The borrower pays {instalment} every month until the loan is repaid.',
        },
      },
      {
        so: 'Dammaanadda',
        en: 'Guarantee',
        if: 'guarantor',
        text: {
          so: '{guarantor} ayaa dammiin ka ah, wuxuuna bixinayaa wixii haray haddii amaah-qaatuhu bixin waayo.',
          en: '{guarantor} guarantees the loan and pays what is left if the borrower does not.',
        },
      },
      extra,
      changes,
      disputes,
    ],
    example: {
      lender: 'Faadumo Xasan Jaamac',
      borrower: 'Nuur Axmed Cilmi',
      currency: 'USD',
      amount: '1200',
      paidOn: '2027-01-15',
      due: '2027-12-31',
      instalment: '100',
      guarantor: 'Cali Axmed Cilmi',
      disputes: 'elders',
      place: 'Muqdisho',
      signedOn: '2027-01-15',
    },
  },
};
