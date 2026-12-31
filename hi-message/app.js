/** The page: two languages, and one session of the bot that runs only here. */
const WORDS = {
  so: { other: 'English', title: 'Fariin qarsoodi ah', waiting: (n) => `${n} fariin ayaa sugaysa`, none: 'Fariin sugaysa ma jirto.', sent: 'Fariintaada si qarsoodi ah ayaa loo diray!' },
  en: { other: 'Soomaali', title: 'Anonymous message', waiting: (n) => (n === 1 ? '1 message is waiting' : `${n} messages are waiting`), none: 'No message is waiting.', sent: 'Your message was sent without your name!' },
};
/** Messages that are there at the start, in both languages. */
const START = [
  { so: 'Kulanka xigta saacad dambe ma ka dhigi karnaa?', en: 'Could we hold the next meeting an hour later?' },
  { so: 'Waad ku mahadsan tihiin caawintii shalay.', en: 'Thank you all for the help yesterday.' },
];
const get = (id) => document.getElementById(id);
const marked = [...document.querySelectorAll('[data-en]')].map((node) => [node, node.textContent, node.dataset.en]);
const queue = [...START];
const shown = [{ so: 'Yaa diyaar u ah tartanka jimcaha?', en: 'Who is ready for the contest on Friday?', left: START.length }];
let language = 'so';

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const mask = () => el('img', { src: 'icon.svg', alt: '', width: 22, height: 22 });
const said = (message) => message.text ?? message[language];

function draw() {
  const w = WORDS[language];
  get('queue').replaceChildren(...(queue.length ? queue.map((message) => el('li', { textContent: said(message) })) : [el('li', { className: 'empty', textContent: w.none })]));
  get('channel').replaceChildren(...shown.slice(-3).map((message) => el('li', {}, el('b', {}, mask(), w.title), el('p', { textContent: `“${said(message)}”` }), el('small', { textContent: w.waiting(message.left) }))));
  get('next').disabled = get('skip').disabled = !queue.length;
}

get('write').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = get('text').value.trim();
  if (!text) return;
  queue.push({ text });
  get('text').value = '';
  get('sent').textContent = WORDS[language].sent;
  draw();
});
get('next').addEventListener('click', () => { const message = queue.shift(); shown.push({ ...message, left: queue.length }); draw(); });
get('skip').addEventListener('click', () => { queue.shift(); draw(); });
get('language').addEventListener('click', () => {
  language = language === 'so' ? 'en' : 'so';
  document.documentElement.lang = language;
  get('language').textContent = WORDS[language].other;
  get('language').lang = language === 'so' ? 'en' : 'so';
  marked.forEach(([node, so, en]) => { node.textContent = language === 'so' ? so : en; });
  get('sent').textContent = '';
  draw();
});
draw();
