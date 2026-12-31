/** The page: two languages, and a small solo game with the points of the bot. */
import { QUESTIONS } from './questions.js';

// The same numbers as src/config.js.
const WAIT = 18_000;
const FAST = 5_000;
const MOST = 40;
const LEAST = 5;
const ROUND = 5;

const WORDS = {
  so: { other: 'English', at: (n) => `Su’aasha ${n} ee ${ROUND}`, points: (n) => `${n} dhibcood`, right: (n) => `Waa sax! +${n}`, wrong: 'Waa khalad.', late: 'Waqtigii waa dhammaaday.', next: 'Xigta', end: 'Natiijada', again: 'Mar kale ciyaar', of: `dhibcood, ${ROUND * MOST} ayaa ugu badan`, best: 'Aad baad u fiican tahay. Garaad waad leedahay.', fine: 'Waa ku fiican tahay. Mar kale isku day.', low: 'Waa bilow. Su’aalo kale ayaa ku sugaya.' },
  en: { other: 'Soomaali', at: (n) => `Question ${n} of ${ROUND}`, points: (n) => `${n} points`, right: (n) => `Correct! +${n}`, wrong: 'Not this time.', late: 'Time is up.', next: 'Next', end: 'See the result', again: 'Play again', of: `points, out of ${ROUND * MOST}`, best: 'Excellent. You have garaad.', fine: 'Well played. Try another round.', low: 'A start. More questions are waiting.' },
};
const marked = [...document.querySelectorAll('[data-en]')].map((node) => [node, node.textContent, node.dataset.en]);
const game = document.getElementById('game');
const toggle = document.getElementById('language');
let language = 'so';
let state = null;
let timer = 0;

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const mixed = (list) => list.map((item) => [Math.random(), item]).sort(([a], [b]) => a - b).map(([, item]) => item);
const pointsFor = (ms) => (ms <= FAST ? MOST : Math.max(LEAST, Math.round(MOST - ((MOST - LEAST) * (ms - FAST)) / (WAIT - FAST))));

function start(running) {
  state = { list: mixed(QUESTIONS).slice(0, ROUND), at: 0, points: 0, chosen: undefined, running };
  open();
}
function open() {
  state.chosen = undefined;
  state.options = state.list[state.at].a.length > 2 ? mixed(state.list[state.at].a) : state.list[state.at].a;
  state.since = performance.now();
  draw();
}
/** `null` means that the time ran out. */
function answer(text) {
  if (state.chosen !== undefined) return;
  cancelAnimationFrame(timer);
  state.chosen = text;
  // The clock of the first question waits until someone plays.
  const spent = state.running ? performance.now() - state.since : 0;
  state.running = true;
  state.won = text === state.list[state.at].c ? pointsFor(spent) : 0;
  state.points += state.won;
  draw();
  game.querySelector('.after button').focus({ preventScroll: true });
}

function draw() {
  const w = WORDS[language];
  if (state.at === ROUND) {
    const share = state.points / (ROUND * MOST);
    game.replaceChildren(el('div', { className: 'result' }, el('strong', { textContent: state.points }), el('p', { textContent: w.of }), el('h2', { textContent: share >= 0.8 ? w.best : share >= 0.4 ? w.fine : w.low }), el('button', { className: 'button', type: 'button', textContent: w.again, onclick: () => start(true) })));
    game.querySelector('h2').style.minHeight = 0;
    return;
  }
  const { q, c } = state.list[state.at];
  const done = state.chosen !== undefined;
  const bar = el('span');
  const last = state.at === ROUND - 1;
  game.replaceChildren(
    el('div', { className: 'game-top' }, el('span', { textContent: w.at(state.at + 1) }), el('span', { textContent: w.points(state.points) })),
    el('div', { className: 'clock' }, bar),
    el('h2', { textContent: q }),
    el('div', { className: 'answers' }, ...state.options.map((text, i) =>
      el('button', { type: 'button', disabled: done, className: done && text === c ? 'right' : done && text === state.chosen ? 'wrong' : '', onclick: () => answer(text) }, el('b', { textContent: 'ABCD'[i] }), text))),
    done
      ? el('div', { className: 'after' }, el('p', { textContent: state.won ? w.right(state.won) : state.chosen === null ? w.late : w.wrong }), el('button', { className: 'button', type: 'button', textContent: last ? w.end : w.next, onclick: () => { state.at += 1; if (state.at === ROUND) draw(); else open(); } }))
      : '',
  );
  if (done || !state.running) return;
  const tick = () => {
    const left = 1 - (performance.now() - state.since) / WAIT;
    bar.style.transform = `scaleX(${Math.max(0, left)})`;
    if (left <= 0) answer(null);
    else timer = requestAnimationFrame(tick);
  };
  tick();
}

function speak(name) {
  language = name;
  document.documentElement.lang = name;
  toggle.textContent = WORDS[name].other;
  toggle.lang = name === 'so' ? 'en' : 'so';
  marked.forEach(([node, so, en]) => { node.textContent = name === 'so' ? so : en; });
  cancelAnimationFrame(timer);
  draw();
}
toggle.addEventListener('click', () => speak(language === 'so' ? 'en' : 'so'));
start(false);
