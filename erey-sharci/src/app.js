import { TERMS, TOPICS, searchTerms } from './terms.js';
import { TOP_LEVEL, answer, dayNumber, emptyProgress, levelOf, queue } from './cards.js';
import { icon } from './icons.js';
import { star } from './star.js';
import { WORDS } from './words.js';
import { load, save } from './store.js';

const $ = (selector) => document.querySelector(selector);
const canSpeak = 'speechSynthesis' in window;

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.includes('-')) node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children.filter(Boolean));
  return node;
}

const state = { ...load(), topic: 'all', open: false, last: null };
const words = () => WORDS[state.language];
/** A topic has its own colour and icon, everywhere on the page. */
const badge = (topic) => el('span', { className: 'badge' }, icon(topic));

// ---------- Flashcard ----------

function renderCard() {
  const cards = queue(TERMS, state.progress, dayNumber(), state.last);
  $('#left').textContent = cards.length ? words().left(cards.length) : '';
  $('#card').className = cards.length ? cards[0].topic : 'done';
  $('#card').replaceChildren(...(cards.length ? card(cards[0]) : done()));
}

function card(term) {
  const question = state.direction;
  const reply = question === 'so' ? 'en' : 'so';
  const level = levelOf(state.progress, term.id);

  const front = el('p', { className: 'term', lang: question, textContent: term[question] });
  const top = el('div', { className: 'card-top' }, badge(term.topic), el('b', { textContent: TOPICS[term.topic][state.language] }), star(level, words().level(level)));
  if (!state.open) {
    return [
      top,
      front,
      el('p', { className: 'meaning', textContent: words().think }),
      el(
        'div',
        { className: 'answers' },
        el('button', { type: 'button', className: 'main', onclick: open }, icon('reveal'), words().reveal),
      ),
    ];
  }
  return [
    top,
    front,
    el('p', { className: 'term reply', lang: reply, textContent: term[reply] }),
    el('p', { className: 'meaning', lang: 'en', textContent: term.enMeaning }),
    el('p', { className: 'meaning', lang: 'so', textContent: term.soMeaning }),
    el(
      'div',
      { className: 'answers' },
      el('button', { type: 'button', className: 'main knew', onclick: () => rate(term, true) }, icon('knew'), words().knew),
      el('button', { type: 'button', className: 'forgot', onclick: () => rate(term, false) }, icon('forgot'), words().forgot),
      canSpeak &&
        el('button', { type: 'button', className: 'listen', onclick: () => speak(term.en) }, icon('listen'), words().listen),
    ),
  ];
}

const done = () => [
  star(TOP_LEVEL, ''),
  el('p', { className: 'term', textContent: words().finished }),
  el('p', { className: 'meaning', textContent: words().finishedMore }),
];

function open() {
  state.open = true;
  renderCard();
  $('#card .main').focus();
}

function rate(term, knewIt) {
  state.progress = answer(state.progress, term.id, knewIt, dayNumber());
  state.last = term.id;
  state.open = false;
  save(state);
  renderCard();
  renderGlossary();
  $('#card .main')?.focus();
}

function speak(text) {
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-GB';
  speech.rate = 0.85;
  speechSynthesis.speak(speech);
}

// ---------- Glossary ----------

function renderTopics() {
  const options = [['all', { [state.language]: words().all }], ...Object.entries(TOPICS)];
  $('#topics').replaceChildren(
    ...options.map(([topic, name]) =>
      el('button', {
        type: 'button',
        className: topic,
        'aria-pressed': String(topic === state.topic),
        onclick: () => {
          state.topic = topic;
          renderTopics();
          renderGlossary();
        },
      }, badge(topic), name[state.language]),
    ),
  );
}

function renderGlossary() {
  const found = searchTerms($('#search').value, state.topic);
  const learned = TERMS.filter(({ id }) => levelOf(state.progress, id) >= 4).length;
  $('#learned').textContent = words().learned(learned, TERMS.length);
  $('#count').textContent = found.length ? words().count(found.length) : words().noMatch;
  $('#terms').replaceChildren(
    ...found.map((term) => {
      const level = levelOf(state.progress, term.id);
      return el(
        'div',
        { className: term.topic },
        badge(term.topic),
        star(level, words().level(level)),
        el('dt', {}, el('b', { lang: 'so', textContent: term.so }), ' ', el('span', { lang: 'en', textContent: term.en })),
        el(
          'dd',
          { lang: state.language, textContent: state.language === 'so' ? term.soMeaning : term.enMeaning },
        ),
      );
    }),
  );
}

// ---------- Page ----------

function render() {
  document.documentElement.lang = state.language;
  document.title = words().pageTitle;
  document.querySelectorAll('[data-word]').forEach((node) => {
    node.textContent = words()[node.dataset.word];
    if (node.dataset.icon) node.prepend(icon(node.dataset.icon));
  });
  $('#search').placeholder = words().search;
  $('#search').setAttribute('aria-label', words().search);
  document.querySelectorAll('[name=direction]').forEach((input) => {
    input.checked = input.value === state.direction;
  });
  renderCard();
  renderTopics();
  renderGlossary();
}

$('#language').addEventListener('click', () => {
  state.language = state.language === 'so' ? 'en' : 'so';
  save(state);
  render();
});
document.querySelectorAll('[name=direction]').forEach((input) =>
  input.addEventListener('change', () => {
    state.direction = input.value;
    state.open = false;
    save(state);
    renderCard();
  }),
);
$('#search').addEventListener('input', renderGlossary);
$('#reset').addEventListener('click', () => {
  if (!confirm(words().confirmReset)) return;
  Object.assign(state, { progress: emptyProgress(), open: false, last: null });
  save(state);
  render();
});

render();
