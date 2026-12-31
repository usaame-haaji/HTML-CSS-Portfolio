/**
 * The glossary. To add a word, add a row to its topic:
 * [Somali, English, meaning in plain Somali, meaning in plain English]
 */
const BY_TOPIC = {
  court: [
    ['maxkamad', 'court', 'Meesha garsooruhu ku dhageysto dacwadaha.', 'The place where a judge hears cases.'],
    ['garsoore', 'judge', 'Qofka go’aamiya dacwadda maxkamadda taalla.', 'The person who decides a case in court.'],
    ['qareen', 'lawyer', 'Qofka sharciga yaqaan ee qof kale u dooda.', 'A person trained in law who speaks for someone else.'],
    ['xeer ilaaliye', 'prosecutor', 'Sarkaalka dawladda ee dembiyada maxkamad geeya.', 'The state lawyer who brings criminal cases to court.'],
    ['dacwoode', 'claimant', 'Qofka dacwadda furay.', 'The person who starts a case.'],
    ['dacwaysane', 'defendant', 'Qofka dacwadda laga furay.', 'The person a case is brought against.'],
    ['marag', 'witness', 'Qofka sheega wuxuu arkay ama maqlay.', 'A person who tells the court what they saw or heard.'],
    ['caddayn', 'evidence', 'Wax muujinaya in arrin run tahay.', 'Something that shows whether a fact is true.'],
    ['xukun', 'judgment', 'Go’aanka maxkamaddu ka gaarto dacwadda.', 'The decision a court makes in a case.'],
    ['racfaan', 'appeal', 'Codsi maxkamad ka sarreysa looga dalbado inay xukun dib u eegto.', 'Asking a higher court to look at a judgment again.'],
    ['Maxkamadda Sare', 'Supreme Court', 'Maxkamadda ugu sarreysa dalka.', 'The highest court in a country.'],
    ['awood garsoor', 'jurisdiction', 'Awoodda ay maxkamaddu u leedahay inay dacwad dhageysato.', 'The power of a court to hear a case.'],
    ['dhageysi', 'hearing', 'Kulanka maxkamaddu dacwadda ku dhageysato.', 'A meeting where the court listens to a case.'],
  ],
  contract: [
    ['heshiis', 'contract', 'Ballan sharcigu waajibinayo in la fuliyo.', 'An agreement that the law will enforce.'],
    ['dhinac', 'party', 'Qof ama shirkad heshiiska ka mid ah.', 'A person or company that is part of a contract.'],
    ['saxiix', 'signature', 'Magacaaga oo aad ku qorto si aad u oggolaato.', 'Your name written by you to show you agree.'],
    ['waajibaad', 'obligation', 'Wax ay tahay inaad samayso.', 'Something you must do.'],
    ['jebinta heshiiska', 'breach of contract', 'Marka dhinac fulin waayo wixii uu ballanqaaday.', 'When a party does not do what the contract says.'],
    ['magdhow', 'compensation', 'Lacag loo bixiyo dhibaato qof gaartay.', 'Money paid for harm someone suffered.'],
    ['iibiye', 'seller', 'Qofka wax iibinaya.', 'A person who sells something.'],
    ['iibsade', 'buyer', 'Qofka wax iibsanaya.', 'A person who buys something.'],
    ['kireyste', 'tenant', 'Qofka hanti kireysta.', 'A person who pays rent to use a property.'],
    ['deyn', 'debt', 'Lacag lagugu leeyahay.', 'Money that you owe.'],
    ['amaah', 'loan', 'Lacag la bixiyo si loo soo celiyo.', 'Money given that must be paid back.'],
    ['dammiin', 'guarantor', 'Qofka ballanqaada inuu bixiyo haddii qof kale bixin waayo.', 'A person who promises to pay if someone else does not.'],
    ['wakaalad', 'power of attorney', 'Awood qoran oo aad qof ku siiso inuu kuu matalo.', 'A document that lets someone act for you.'],
  ],
  crime: [
    ['dembi', 'crime', 'Fal sharcigu ciqaab ku leeyahay.', 'An act the law punishes.'],
    ['ciqaab', 'punishment', 'Waxa lagu xukumo qof dembi galay.', 'What a person must suffer for a crime.'],
    ['eedeysane', 'accused', 'Qofka dembi lagu soo oogay.', 'The person charged with a crime.'],
    ['tuhmane', 'suspect', 'Qofka loo maleynayo inuu dembi galay.', 'A person the police think may have done a crime.'],
    ['baaritaan', 'investigation', 'Raadinta xogta iyo caddaynta.', 'The work of finding facts and evidence.'],
    ['xarig', 'arrest', 'Marka booliisku qof qabto.', 'When the police take and hold a person.'],
    ['xabsi', 'prison', 'Meesha lagu hayo dadka la xukumay.', 'The place where convicted people are kept.'],
    ['tuugo', 'theft', 'Qaadashada hanti qof kale leeyahay iyada oo aan la oggolaan.', 'Taking someone’s property without permission.'],
    ['khiyaano', 'fraud', 'Been la isticmaalo si wax loo helo.', 'Lying to someone to get money or an advantage.'],
    ['musuqmaasuq', 'corruption', 'Awood dadweyne oo dano gaar ah loo isticmaalo.', 'Using public power for private gain.'],
    ['laaluush', 'bribe', 'Lacag la siiyo mas’uul si uu si khaldan u shaqeeyo.', 'Money given to an official to act wrongly.'],
    ['dhibbane', 'victim', 'Qofka dembigu dhibaateeyay.', 'A person harmed by a crime.'],
  ],
  state: [
    ['dastuur', 'constitution', 'Sharciga ugu sarreeya dalka.', 'The highest law of a country.'],
    ['sharci', 'law', 'Xeer dawladdu dejisay oo dadka ku waajib ah.', 'A rule made by the state that people must follow.'],
    ['qodob', 'article', 'Qayb tirsan oo sharciga ama dastuurka ka mid ah.', 'A numbered part of a law or constitution.'],
    ['baarlamaan', 'parliament', 'Golaha sharciga dejiya.', 'The body that makes laws.'],
    ['wax-ka-beddel', 'amendment', 'Isbeddel lagu sameeyo sharci jira.', 'A change made to an existing law.'],
    ['muwaadin', 'citizen', 'Qofka dalka u dhashay ama jinsiyaddiisa haysta.', 'A person who legally belongs to a country.'],
    ['xuquuqda aadanaha', 'human rights', 'Xuquuqda qof kasta uu leeyahay.', 'Rights that every person has.'],
    ['madax-bannaanida garsoorka', 'judicial independence', 'In garsoorayaashu go’aan qaataan iyada oo aan cidna faragelin.', 'Judges being free to decide without pressure.'],
    ['xeer dhaqameed', 'customary law', 'Xeerarka ka yimid dhaqanka bulshada.', 'Rules that come from a community’s traditions.'],
  ],
  family: [
    ['guur', 'marriage', 'Midowga sharciga ah ee laba qof.', 'The legal union of two people.'],
    ['furriin', 'divorce', 'Dhammaadka sharciga ah ee guurka.', 'The legal end of a marriage.'],
    ['dhaxal', 'inheritance', 'Hantida laga helo qof dhintay.', 'Property received from someone who has died.'],
    ['dardaaran', 'will', 'Qoraal sheegaya sida hantidaada loo qaybiyo markaad dhimato.', 'A document saying who gets your property when you die.'],
    ['lahaansho', 'ownership', 'Xaqa aad hanti u leedahay.', 'The legal right to have something as yours.'],
    ['hanti', 'property', 'Wax qof leeyahay.', 'Something that a person owns.'],
    ['muran', 'dispute', 'Khilaaf u dhexeeya laba dhinac.', 'A disagreement between two sides.'],
    ['dhexdhexaadin', 'mediation', 'In qof saddexaad laba dhinac ka caawiyo inay heshiiyaan.', 'A third person helping two sides reach agreement.'],
    ['garqaadid', 'arbitration', 'In qof ay labada dhinac doorteen muranka go’aamiyo.', 'Letting a person both sides chose decide a dispute.'],
  ],
};

export const TOPICS = {
  court: { so: 'Maxkamadda', en: 'Court' },
  contract: { so: 'Heshiisyada', en: 'Contracts' },
  crime: { so: 'Dembiyada', en: 'Crime' },
  state: { so: 'Dawladda', en: 'The state' },
  family: { so: 'Qoyska iyo hantida', en: 'Family and property' },
};

export const TERMS = Object.entries(BY_TOPIC).flatMap(([topic, rows]) =>
  rows.map(([so, en, soMeaning, enMeaning]) => ({
    id: en.toLowerCase().replace(/[^a-z]+/g, '-'),
    topic,
    so,
    en,
    soMeaning,
    enMeaning,
  })),
);

/** Forgiving search: ignores case, accents and which apostrophe was typed. */
const fold = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘ʼ`]/g, "'")
    .toLowerCase();

export function searchTerms(query, topic = 'all') {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const score = (term) => {
    const names = [fold(term.so), fold(term.en)];
    if (names.some((name) => name.startsWith(words.join(' ')))) return 0;
    if (words.every((word) => names.some((name) => name.includes(word)))) return 1;
    return 2;
  };
  return TERMS.filter((term) => {
    if (topic !== 'all' && term.topic !== topic) return false;
    const all = fold([term.so, term.en, term.soMeaning, term.enMeaning].join(' '));
    return words.every((word) => all.includes(word));
  }).sort((a, b) => (words.length ? score(a) - score(b) : 0) || a.so.localeCompare(b.so, 'so'));
}
