import './base.css';
import './try.css';
import './bold.css';
import './v62.css';
import './v63.css';
import { $, $$, clamp, still, burst } from './util.js';
import { hero } from './hero.js';
import { film } from './film.js';
import { studio, CONCEPTS } from './studio.js';
import { tryOut } from './try.js';
import { alive } from './alive.js';

hero();
film($('[data-film]'));
studio($('[data-mix]'));
tryOut($('[data-try]'));
alive({ concepts: CONCEPTS });

/* ---------- how it works: pick a step to see it (no timer) ---------- */
const acc = $('[data-acc]');
const items = $$('li', acc);
const frameEl = $('[data-panels]');
const panels = $$('.pn', frameEl);
function show(i) {
  items.forEach((li, j) => { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-expanded', String(j === i)); });
  panels.forEach((pn, j) => pn.classList.toggle('on', j === i));
  frameEl.dataset.step = i;
}
items.forEach((li, i) => $('button', li).addEventListener('click', () => show(i)));
show(0);

/* ---------- founding pricing form (not sent anywhere yet) ---------- */
const form = $('[data-form]'), note = $('[data-form-note]');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  let ok = true;
  ['name', 'agency', 'email'].forEach((n) => {
    const el = form.elements[n];
    const bad = !el.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
    el.setAttribute('aria-invalid', String(bad)); if (bad) ok = false;
  });
  if (!ok) {
    note.className = 'form-note'; note.textContent = 'Add your name, agency and a work email.';
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    return;
  }
  note.className = 'form-note ok';
  note.textContent = `Thanks. We’ll write to ${form.elements.email.value.trim()} within two working days.`;
  const b = form.querySelector('button[type=submit]').getBoundingClientRect();
  burst(b.left + b.width / 2, b.top + b.height / 2, 28);
});
