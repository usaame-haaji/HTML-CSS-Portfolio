import { TEMPLATES } from './templates.js';
import { build, missing, toText, warnings } from './contract.js';
import { icon } from './icons.js';
import { WORDS } from './words.js';
import { load, save } from './store.js';

const $ = (selector) => document.querySelector(selector);

/** Builds an element. Text goes in as text, so nothing a person types can run. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.includes('-')) node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children);
  return node;
}

// `drafts` keeps a separate set of answers for each kind of contract.
const state = { language: 'so', view: 'so', type: 'rent', drafts: {}, ...load() };
if (!(state.type in TEMPLATES)) state.type = 'rent';

const words = () => WORDS[state.language];
const data = () => (state.drafts[state.type] ??= {});
const languages = () => (state.view === 'both' ? ['so', 'en'] : [state.view]);

// ---------- Form ----------

function renderPage() {
  document.documentElement.lang = state.language;
  document.title = words().pageTitle;
  document.querySelectorAll('[data-word]').forEach((node) => {
    node.textContent = words()[node.dataset.word];
    if (node.dataset.icon) node.prepend(icon(node.dataset.icon));
  });
  document.querySelectorAll('[name=view]').forEach((input) => {
    input.checked = input.value === state.view;
  });
  renderForm();
  renderPaper();
}

function renderForm() {
  $('#kinds').replaceChildren(
    ...Object.entries(TEMPLATES).map(([type, { name }]) =>
      el(
        'label',
        { className: type },
        el('input', {
          type: 'radio',
          name: 'kind',
          value: type,
          checked: type === state.type,
          onchange: () => {
            state.type = type;
            renderFields();
            renderPaper();
          },
        }),
        el('span', {}, icon(type), el('b', { textContent: name[state.language] })),
      ),
    ),
  );
  renderFields();
}

function renderFields() {
  $('#fields').replaceChildren(...TEMPLATES[state.type].fields.map(renderField));
}

function renderField(field) {
  const id = `field-${field.key}`;
  const input = el(field.type === 'choice' ? 'select' : field.type === 'long' ? 'textarea' : 'input', {
    id,
    name: field.key,
  });
  if (field.type === 'choice') {
    input.append(
      ...field.options.map((option) => el('option', { value: option.value, textContent: option[state.language] })),
    );
  }
  if (field.type === 'date') input.type = 'date';
  if (field.type === 'number' || field.type === 'money') {
    Object.assign(input, { type: 'number', min: field.type === 'money' ? 0 : 1, step: field.type === 'money' ? 'any' : 1 });
    if (field.max) input.max = field.max;
  }
  if (field.type === 'long') input.rows = 3;
  if (field.type === 'text') input.maxLength = 200;

  input.value = data()[field.key] ?? field.options?.[0].value ?? '';
  input.addEventListener('input', () => {
    data()[field.key] = input.value;
    renderPaper();
  });

  const label = el('label', { htmlFor: id, textContent: field[state.language] });
  if (field.optional || field.key === 'extra') label.append(el('small', { textContent: ` ${words().optional}` }));
  return el('div', { className: field.wide ? 'field wide' : 'field' }, label, input);
}

// ---------- Contract ----------

function renderPaper() {
  const paper = $('#paper');
  document.body.dataset.kind = state.type;
  paper.classList.toggle('both', state.view === 'both');
  const [first, second] = languages().map((language) => ({ language, ...build(state.type, data(), language) }));
  const pair = (draw) => [first, second].filter(Boolean).map((contract) => draw(contract));
  const row = (className, draw) => el('div', { className: `row ${className}` }, ...pair(draw));

  const clauseRows = first.clauses.map((_, i) =>
    row('clause', ({ language, clauses }) =>
      el(
        'section',
        { lang: language },
        el('h3', { textContent: `${clauses[i].number}. ${clauses[i].heading}` }),
        el('p', {}, ...clauses[i].parts.map((part) => (typeof part === 'string' ? part : value(part)))),
      ),
    ),
  );

  paper.replaceChildren(
    row('title', ({ language, title }) => el('h2', { lang: language, textContent: title })),
    row('parties', ({ language, parties }) =>
      el(
        'div',
        { lang: language },
        el('p', { textContent: WORDS[language].between }),
        ...parties.map(({ role, name }) => el('p', {}, el('b', { textContent: `${role}: ` }), value(name))),
      ),
    ),
    ...clauseRows.slice(0, -1),
    // Printed together, so signatures never end up alone on a page.
    el(
      'div',
      { className: 'closing' },
      clauseRows.at(-1),
      row('signed', ({ language, signed }) =>
        el('p', { lang: language }, `${WORDS[language].signedAt} `, value(signed.place), ', ', value(signed.on)),
      ),
      signatures([first, second].filter(Boolean)),
    ),
  );
  renderStatus();
  save(state);
}

/** A filled-in value or a blank. Clicking it goes to its field. */
function value({ field, value: text }) {
  const label = TEMPLATES[state.type].fields.find(({ key }) => key === field)[state.language];
  return el('a', {
    href: `#field-${field}`,
    className: text ? 'value' : 'value blank',
    textContent: text || '\u00a0',
    title: label,
    'aria-label': `${label}: ${text || '…'}`,
    onclick: (event) => {
      event.preventDefault();
      const input = $(`#field-${field}`);
      input.scrollIntoView({ block: 'center' });
      input.focus();
    },
  });
}

function signatures(contracts) {
  const line = (names) => el('div', { className: 'line' }, el('p', { textContent: names }));
  const both = (pick) => contracts.map(pick).join(' / ');
  return el(
    'div',
    { className: 'signatures' },
    line(both(({ parties }) => parties[0].role)),
    line(both(({ parties }) => parties[1].role)),
    line(`${both(({ language }) => WORDS[language].witness)} 1`),
    line(`${both(({ language }) => WORDS[language].witness)} 2`),
  );
}

function renderStatus() {
  const blanks = missing(state.type, data()).length;
  const all = missing(state.type, {}).length;
  $('#bar').style.width = `${((all - blanks) / all) * 100}%`;
  $('#progress').replaceChildren(...(blanks ? [] : [icon('ready')]), el('b', { textContent: blanks ? words().left(blanks) : words().ready }), ` ${words().hint}`);
  $('#warnings').replaceChildren(
    ...warnings(state.type, data()).map((key) => el('li', {}, icon('warn'), words().warnings[key])),
  );
}

function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($('#toast').textContent = ''), 3500);
}

// ---------- Events ----------

$('#language').addEventListener('click', () => {
  state.language = state.language === 'so' ? 'en' : 'so';
  renderPage();
});
document.querySelectorAll('[name=view]').forEach((input) =>
  input.addEventListener('change', () => {
    state.view = input.value;
    renderPaper();
  }),
);
$('#form').addEventListener('submit', (event) => event.preventDefault());
$('#example').addEventListener('click', () => {
  state.drafts[state.type] = { ...TEMPLATES[state.type].example };
  renderFields();
  renderPaper();
});
$('#clear').addEventListener('click', () => {
  if (!confirm(words().confirmClear)) return;
  state.drafts[state.type] = {};
  renderFields();
  renderPaper();
});
$('#print').addEventListener('click', () => window.print());
$('#copy').addEventListener('click', async () => {
  const text = languages().map((language) => toText(build(state.type, data(), language))).join('\n\n\n');
  try {
    await navigator.clipboard.writeText(text);
    toast(words().copied);
  } catch {
    toast(words().copyFailed);
  }
});

renderPage();
