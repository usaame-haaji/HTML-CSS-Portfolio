import { SOURCES, missingFields } from './sources.js';
import { bibliography, citeAgain, footnote, toHtml, toText } from './format.js';
import { asText, grouped, load, save } from './library.js';

const $ = (selector) => document.querySelector(selector);

const state = {
  type: 'book',
  data: { ...SOURCES.book.example },
  editing: null,
  activeField: null,
  items: load(),
};

// ---------- Form ----------

function renderTypes() {
  $('.types').replaceChildren(
    ...Object.entries(SOURCES).map(([type, { label }]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-pressed', String(type === state.type));
      button.addEventListener('click', () => open(type, {}));
      return button;
    }),
  );
}

function renderForm() {
  const source = SOURCES[state.type];
  $('#form-title').textContent = state.editing ? `Edit ${source.label.toLowerCase()}` : source.label;
  $('#save').textContent = state.editing ? 'Save changes' : 'Save source';
  $('#type-note').textContent = source.note ?? '';
  $('#type-note').hidden = !source.note;
  $('#form-error').textContent = '';
  $('#inputs').replaceChildren(...source.fields.map(renderField));
}

function renderField(field) {
  const id = `field-${field.key}`;
  const wrap = document.createElement('div');
  wrap.className = 'field';
  wrap.classList.toggle('short', Boolean(field.short));
  wrap.classList.toggle('check', Boolean(field.checkbox));

  const input = document.createElement(field.names ? 'textarea' : 'input');
  input.id = id;
  input.name = field.key;
  if (field.checkbox) {
    input.type = 'checkbox';
    input.checked = Boolean(state.data[field.key]);
  } else {
    input.value = state.data[field.key] ?? '';
    input.autocomplete = 'off';
  }
  if (field.names) input.rows = 2;
  input.required = Boolean(field.required);

  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = field.label;
  if (field.required) {
    const mark = document.createElement('span');
    mark.className = 'needed';
    mark.textContent = ' needed';
    label.append(mark);
  }

  const hint = field.names ? 'One name on each line. Write “Xasan, Cali” to choose the filing name.' : field.hint;
  wrap.append(...(field.checkbox ? [input, label] : [label, input]));
  if (hint) {
    const help = document.createElement('small');
    help.id = `${id}-hint`;
    help.textContent = hint;
    input.setAttribute('aria-describedby', help.id);
    wrap.append(help);
  }

  input.addEventListener('input', () => {
    state.data[field.key] = field.checkbox ? input.checked : input.value;
    renderSheet();
  });
  input.addEventListener('focus', () => setActive(field.key));
  input.addEventListener('blur', () => setActive(null));
  return wrap;
}

function setActive(key) {
  state.activeField = key;
  renderSheet();
}

function open(type, data, editing = null) {
  Object.assign(state, { type, data: { ...data }, editing, activeField: null });
  renderTypes();
  renderForm();
  renderSheet();
}

// ---------- Preview ----------

function renderSheet() {
  const runs = footnote(state.type, state.data);
  const isEmpty = !toText(runs).replace(/[^\p{L}\p{N}]/gu, '');
  $('#footnote').innerHTML = isEmpty
    ? '<span class="waiting">Your footnote appears here as you type.</span>'
    : toHtml(runs, state.activeField);
  $('.again').hidden = isEmpty;
  if (!isEmpty) $('#again').innerHTML = toHtml(citeAgain(state.type, state.data, firstNote()));
}

const firstNote = () => $('#first-note').value.replace(/\D/g, '');

// ---------- Library ----------

function renderLibrary() {
  const groups = grouped(state.items);
  $('#library-actions').hidden = !groups.length;
  if (!groups.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Save a source and it is filed here under the right heading, in alphabetical order.';
    $('#library').replaceChildren(empty);
    return;
  }
  $('#library').replaceChildren(
    ...groups.map(({ title, items }) => {
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = title;
      const list = document.createElement('ul');
      list.append(...items.map(renderItem));
      section.append(heading, list);
      return section;
    }),
  );
}

function renderItem(item) {
  const li = document.createElement('li');
  const text = document.createElement('span');
  const runs = bibliography(item.type, item.data);
  text.innerHTML = toHtml(runs);
  li.append(
    text,
    smallButton('Edit', toText(runs), () => {
      open(item.type, item.data, item.id);
      $('.fields').scrollIntoView({ block: 'start' });
      $('#inputs').querySelector('input, textarea').focus();
    }),
    smallButton('Remove', toText(runs), () => {
      state.items = state.items.filter(({ id }) => id !== item.id);
      if (state.editing === item.id) state.editing = null;
      persist('Source removed');
      renderForm();
    }),
  );
  return li;
}

function smallButton(label, about, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'quiet';
  button.textContent = label;
  button.setAttribute('aria-label', `${label}: ${about}`);
  button.addEventListener('click', onClick);
  return button;
}

function persist(message) {
  const stored = save(state.items);
  renderLibrary();
  toast(stored ? message : 'This browser blocked saving. Copy your list before you leave.');
}

// ---------- Copy and download ----------

/** Copies with italics for Word, and falls back to plain text. */
async function copy(html, text) {
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      }),
    ]);
    toast('Copied, with italics');
  } catch {
    try {
      await navigator.clipboard.writeText(text);
      toast('Copied as plain text');
    } catch {
      toast('This browser blocked copying. Select the text and copy it yourself.');
    }
  }
}

function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($('#toast').textContent = ''), 3200);
}

// ---------- Events ----------

$('.fields').addEventListener('submit', (event) => {
  event.preventDefault();
  const missing = missingFields(state.type, state.data);
  if (missing.length) {
    $('#form-error').textContent = `Fill in: ${missing.join(', ')}.`;
    const first = SOURCES[state.type].fields.find((field) => field.label === missing[0]);
    $(`#field-${first.key}`).focus();
    return;
  }
  const item = { id: state.editing ?? crypto.randomUUID(), type: state.type, data: { ...state.data } };
  const wasEditing = Boolean(state.editing);
  state.items = [...state.items.filter(({ id }) => id !== item.id), item];
  open(state.type, {});
  persist(wasEditing ? 'Changes saved' : 'Source saved');
});

$('#example').addEventListener('click', () => open(state.type, SOURCES[state.type].example, state.editing));
$('#clear').addEventListener('click', () => open(state.type, {}));
$('#first-note').addEventListener('input', renderSheet);

$('[data-copy="footnote"]').addEventListener('click', () => {
  const runs = footnote(state.type, state.data);
  if (runs.length) copy(toHtml(runs), toText(runs));
});
$('[data-copy="again"]').addEventListener('click', () => {
  const runs = citeAgain(state.type, state.data, firstNote());
  copy(toHtml(runs), toText(runs));
});
$('#copy-all').addEventListener('click', () => {
  const html = grouped(state.items)
    .map(
      ({ title, items }) =>
        `<h3>${title}</h3>${items.map((i) => `<p>${toHtml(bibliography(i.type, i.data))}</p>`).join('')}`,
    )
    .join('');
  copy(html, asText(state.items));
});
$('#download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([asText(state.items)], { type: 'text/plain' }));
  link.download = 'bibliography.txt';
  link.click();
  URL.revokeObjectURL(link.href);
});

open(state.type, state.data);
renderLibrary();
