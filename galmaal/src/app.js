import { WORDS } from './words.js';
import { addDays, deadline, isDate, today, weekday } from './dates.js';
import { KINDS, STAGES, agenda, cleanCase, makeBackup, merge, parseBackup, search, sortCases } from './cases.js';
import { toCalendar } from './calendar.js';
import { exampleCases } from './example.js';
import * as store from './store.js';

const $ = (selector) => document.querySelector(selector);

/** Builds an element. Text goes in as text, so nothing a person types can run. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.includes('-')) node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

let cases = store.loadCases();
let language = store.loadLanguage();
let editing = null; // The case open in the editor.

const words = () => WORDS[language];

// ---------- Words and dates ----------

function whenText(daysLeft) {
  if (daysLeft < 0) return words().late(-daysLeft);
  if (daysLeft === 0) return words().today;
  if (daysLeft === 1) return words().tomorrow;
  return words().inDays(daysLeft);
}

function dateText(iso, { withWeekday = false } = {}) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = `${day} ${words().months[month - 1]} ${year}`;
  return withWeekday ? `${words().weekdays[weekday(iso)]}, ${date}` : date;
}

const urgency = (daysLeft) => (daysLeft < 0 ? 'late' : daysLeft <= 3 ? 'soon' : 'later');

// ---------- Drawing the page ----------

function render() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-word]').forEach((node) => {
    node.textContent = words()[node.dataset.word];
  });
  $('#language').lang = language === 'so' ? 'en' : 'so';
  $('#search').placeholder = words().search;
  $('#search').setAttribute('aria-label', words().search);
  renderLook();
  renderAgenda();
  renderFolders();
  renderCalculator();
}

/** The button says what a press will bring. */
function renderLook() {
  const { dataset } = document.documentElement;
  const label = dataset.look === 'black' ? words().makeWhite : words().makeBlack;
  $('#look').title = label;
  $('#look').setAttribute('aria-label', label);
  $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--page').trim();
}

function renderAgenda() {
  const entries = agenda(cases, today());
  $('#agenda-empty').hidden = entries.length > 0;
  $('#calendar').hidden = entries.length === 0;
  $('#agenda').replaceChildren(
    ...entries.slice(0, 8).map((entry) => {
      const [, month, day] = entry.on.split('-').map(Number);
      return el(
        'li',
        { className: urgency(entry.daysLeft) },
        el('span', { className: 'leaf', 'aria-hidden': 'true' }, el('b', { textContent: day }), words().months[month - 1]),
        el(
          'div',
          {},
          el('button', { type: 'button', className: 'link', textContent: entry.case.title, onclick: () => openEditor(entry.case) }),
          el('p', { textContent: entry.what || words().kinds[entry.kind] }),
          el('p', { className: 'when', textContent: whenText(entry.daysLeft) }),
        ),
        el('input', {
          type: 'checkbox',
          title: words().done,
          'aria-label': `${words().done}: ${entry.what || words().kinds[entry.kind]}, ${entry.case.title}`,
          onchange: () => finishDate(entry),
        }),
      );
    }),
  );
}

function renderFolders() {
  const query = $('#search').value;
  const now = today();
  const shown = sortCases(search(cases, query), now);
  $('#cases-empty').hidden = shown.length > 0;
  $('#cases-empty p').textContent = cases.length ? words().noMatch : words().noCases;
  $('#example').hidden = cases.length > 0;
  $('#folders').replaceChildren(...shown.map((item) => renderFolder(item, now)));
}

function renderFolder(item, now) {
  const [next] = agenda([item], now);
  return el(
    'li',
    { className: `folder ${item.stage}` },
    el('p', { className: 'tab' }, el('span', { textContent: words().stages[item.stage] }), item.number),
    el(
      'div',
      { className: 'face' },
      el(
        'div',
        {},
        el('h3', {}, el('button', { type: 'button', textContent: item.title, onclick: () => openEditor(item) })),
        el('p', { textContent: [item.client, item.court].filter(Boolean).join(', ') }),
      ),
      next &&
        el(
          'p',
          { className: `stamp ${urgency(next.daysLeft)}` },
          el('b', { textContent: whenText(next.daysLeft) }),
          dateText(next.on),
        ),
    ),
  );
}

function renderCalculator() {
  const from = $('#calc-from').value;
  const days = Number($('#calc-days').value);
  const valid = isDate(from) && Number.isInteger(days) && days >= 0 && days <= 3650;
  $('#calc-result').textContent = valid
    ? dateText(deadline(from, days, { workingOnly: $('#calc-working').checked }), { withWeekday: true })
    : '…';
}

// ---------- Changing cases ----------

function commit(next, message) {
  cases = next;
  const stored = store.saveCases(cases);
  renderAgenda();
  renderFolders();
  toast(stored ? message : words().blocked);
}

function finishDate(entry) {
  const next = cases.map((item) =>
    item.id === entry.case.id
      ? { ...item, dates: item.dates.map((d) => (d.id === entry.id ? { ...d, done: true } : d)) }
      : item,
  );
  commit(next, words().done);
}

function openEditor(item) {
  editing = item ?? cleanCase({});
  const form = $('#case-form');
  form.elements.stage.replaceChildren(
    ...STAGES.map((stage) => el('option', { value: stage, textContent: words().stages[stage] })),
  );
  for (const key of ['title', 'number', 'client', 'court', 'stage', 'notes']) form.elements[key].value = editing[key];
  $('#case-dates').replaceChildren(...editing.dates.map(dateRow));
  $('#case-error').textContent = '';
  $('#delete-case').hidden = !cases.some(({ id }) => id === editing.id);
  $('#editor').showModal();
}

function dateRow(entry) {
  const row = el('div', { className: 'date-row' });
  row.dataset.id = entry.id;
  row.append(
    el('input', { type: 'date', name: 'on', value: entry.on, 'aria-label': words().on }),
    el(
      'select',
      { name: 'kind', 'aria-label': words().kind },
      ...KINDS.map((kind) =>
        el('option', { value: kind, textContent: words().kinds[kind], selected: kind === entry.kind }),
      ),
    ),
    el('input', {
      name: 'what',
      value: entry.what,
      maxLength: 200,
      placeholder: words().what,
      autocomplete: 'off',
      'aria-label': words().what,
    }),
    el(
      'label',
      { className: 'check' },
      el('input', { type: 'checkbox', name: 'done', checked: entry.done }),
      words().done,
    ),
    el('button', { type: 'button', className: 'link', textContent: words().removeDate, onclick: () => row.remove() }),
  );
  return row;
}

function readEditor() {
  const form = $('#case-form');
  const field = (key) => form.elements[key].value;
  return cleanCase({
    id: editing.id,
    title: field('title'),
    number: field('number'),
    client: field('client'),
    court: field('court'),
    stage: field('stage'),
    notes: field('notes'),
    dates: [...document.querySelectorAll('.date-row')].map((row) => ({
      id: row.dataset.id,
      on: row.querySelector('[name=on]').value,
      kind: row.querySelector('[name=kind]').value,
      what: row.querySelector('[name=what]').value,
      done: row.querySelector('[name=done]').checked,
    })),
  });
}

// ---------- Files ----------

function download(name, type, content) {
  const link = el('a', { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  link.click();
  URL.revokeObjectURL(link.href);
}

async function restore(file) {
  try {
    const incoming = parseBackup(await file.text());
    commit(merge(cases, incoming), words().restored(incoming.length));
  } catch {
    toast(words().badFile);
  }
}

function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($('#toast').textContent = ''), 3500);
}

// ---------- Events ----------

$('#language').addEventListener('click', () => {
  language = language === 'so' ? 'en' : 'so';
  store.saveLanguage(language);
  render();
});
$('#look').addEventListener('click', () => {
  const { dataset } = document.documentElement;
  dataset.look = dataset.look === 'black' ? 'white' : 'black';
  store.saveLook(dataset.look);
  renderLook();
});
$('#search').addEventListener('input', renderFolders);
$('#new-case').addEventListener('click', () => openEditor());
$('#example').addEventListener('click', () => commit(exampleCases(today()), words().saved));
$('#calculator').addEventListener('input', renderCalculator);
$('#calculator').addEventListener('submit', (event) => event.preventDefault());

$('#add-date').addEventListener('click', () => {
  const row = dateRow({ id: crypto.randomUUID(), on: addDays(today(), 7), kind: 'hearing', what: '', done: false });
  $('#case-dates').append(row);
  row.querySelector('input').focus();
});
$('#close-editor').addEventListener('click', () => $('#editor').close());
$('#case-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const item = readEditor();
  if (!item.title) {
    $('#case-error').textContent = words().needTitle;
    $('#case-title').focus();
    return;
  }
  commit(merge(cases, [item]), words().saved);
  $('#editor').close();
});
$('#delete-case').addEventListener('click', () => {
  if (!confirm(words().confirmRemove)) return;
  commit(cases.filter(({ id }) => id !== editing.id), words().removed);
  $('#editor').close();
});

$('#backup').addEventListener('click', () => download(`galmaal-${today()}.json`, 'application/json', makeBackup(cases)));
$('#restore').addEventListener('click', () => $('#restore-file').click());
$('#restore-file').addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (file) restore(file);
  event.target.value = '';
});
$('#calendar').addEventListener('click', () => {
  const ics = toCalendar(agenda(cases, today()), (kind) => words().kinds[kind]);
  download('galmaal.ics', 'text/calendar', ics);
});

$('#calc-from').value = today();
render();
