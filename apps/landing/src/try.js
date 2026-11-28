import { setBrand } from './brand.js';
import { CATEGORIES, pickCategory } from './tryset.js';
import { cad, esc } from './cad.js';
import { $, $$, still, burst } from './util.js';

// The try-out, brought back from v4.1/v5.1: brief or prompt → angles → a dithered "making" moment → the routes in every size.
// The routes come from ready-made sets in tryset.js (the page says so). Nothing is generated live.
// "Make it editable" carries the brief and the routes they liked into the founding pricing form.

const BAYER = (() => { const m = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]; return (x, y) => m[(y % 8) * 8 + (x % 8)] / 64; })();
// the banner's own colours come out of ordered-dither noise
function dither(canvas, pal, dur) {
  return new Promise((done) => {
    const W = 36, H = Math.round(36 * canvas.clientHeight / Math.max(1, canvas.clientWidth)) || 45;
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');
    const noise = [pal[1], pal[2], '#fff4e2', '#2443f0', '#ffc21a', '#ff4f2b'];
    const t0 = performance.now();
    const draw = (now) => {
      const k = Math.min(1, (now - t0) / (dur * 1000));
      const p = (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) * 1.05;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const t = BAYER(x, y) * 0.85 + (y / H) * 0.15;
        g.fillStyle = t < p || Math.random() < 0.3 ? pal[0] : noise[(Math.random() * noise.length) | 0];
        g.fillRect(x, y, 1, 1);
      }
      if (k < 1) requestAnimationFrame(draw); else done();
    };
    requestAnimationFrame(draw);
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

export function tryOut(section) {
  if (!section) return;
  const studio = $('[data-studio]', section);
  const panes = Object.fromEntries($$('[data-pane-try]', section).map((p) => [p.dataset.paneTry, p]));
  const dots = $$('[data-dot]', section);
  const form = panes.brief;
  const catsEl = $('[data-cats]', section);
  const state = { mode: 'brief', cat: null, catByHand: false, brand: '', text: '', made: new Set(), size: 'k-45' };

  catsEl.innerHTML = Object.entries(CATEGORIES).map(([k, c]) => `<label class="chip-r"><input type="radio" name="cat" value="${k}"><span>${c.label}</span></label>`).join('');
  const setCat = (k, byHand = false) => {
    state.cat = k; if (byHand) state.catByHand = true;
    $$('input', catsEl).forEach((i) => { i.checked = i.value === k; });
  };
  catsEl.addEventListener('change', (e) => setCat(e.target.value, true));

  const modeBox = (m) => $(`[data-mode="${m}"]`, form);
  $$('input[name="mode"]', form).forEach((r) => r.addEventListener('change', () => {
    state.mode = r.value;
    modeBox('brief').hidden = r.value !== 'brief';
    modeBox('prompt').hidden = r.value !== 'prompt';
  }));
  const textNow = () => state.mode === 'brief'
    ? form.brief.value.trim()
    : [form.what.value.trim(), form.who.value.trim()].filter(Boolean).join(' · ');
  form.addEventListener('input', (e) => {
    if (e.target.name === 'cat' || state.catByHand) return;
    const k = pickCategory(textNow());
    if (k) setCat(k);
  });
  $('[data-sample]', section).addEventListener('click', () => {
    const k = state.cat || 'food'; const c = CATEGORIES[k];
    setCat(k);
    form.brief.value = c.sample.brief; form.what.value = c.sample.what; form.who.value = c.sample.who;
    form.brand.value = c.brand; brandTyped = false;
    form.brief.classList.remove('flash'); void form.brief.offsetWidth; form.brief.classList.add('flash');
  });

  let brandTyped = false;
  form.brand.addEventListener('input', () => { brandTyped = true; });
  const order = ['brief', 'ideas', 'make'];
  const go = (name) => {
    Object.entries(panes).forEach(([k, p]) => { p.hidden = k !== name; p.classList.toggle('is-on', k === name); });
    dots.forEach((d) => { const i = order.indexOf(d.dataset.dot), j = order.indexOf(name); d.classList.toggle('is-on', i === j); d.classList.toggle('is-done', i < j); });
    const r = studio.getBoundingClientRect();
    if (r.top < 0) studio.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    $('input:not([type=radio]), textarea, button', panes[name])?.focus({ preventScroll: true });
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    state.text = textNow();
    const err = $('[data-err-brief]', form);
    if (state.text.length < 3) { err.textContent = 'Add a few words about the product first, or use a sample.'; err.hidden = false; return; }
    if (!state.cat) { err.textContent = 'Pick the closest category so we show the right examples.'; err.hidden = false; return; }
    err.hidden = true;
    state.brand = form.brand.value.trim() || CATEGORIES[state.cat].brand;
    // their own brand: every ad on the page takes it
    if (brandTyped && form.brand.value.trim()) setBrand(form.brand.value.trim());
    showIdeas();
    go('ideas');
  });

  const ideasEl = $('[data-ideas]', section);
  const routes = () => CATEGORIES[state.cat].routes;
  const showIdeas = () => {
    $('[data-brand-name]', section).textContent = state.brand;
    ideasEl.innerHTML = routes().map((r, i) => `
      <li class="idea" style="--acc:${r.pal[2]};--bg:${r.pal[0]};--fg:${r.pal[1]};--i:${i}${r.img ? `;--img:url(/v6/brimble/${r.img}.webp);--pos:${r.pos}` : ''}">
        <span class="idea__n">0${i + 1}</span>
        <span class="idea__wire wire--${r.tpl}" aria-hidden="true"><i></i><i></i><i></i></span>
        <h4>${esc(r.name)}</h4>
        <p>${esc(r.angle)}</p>
        <span class="idea__tags">${r.tags.map((t) => `<em>${esc(t)}</em>`).join('')}</span>
        <button class="btn btn-quiet btn-sm" type="button" data-gen="${i}">Make this one</button>
      </li>`).join('');
  };
  $('[data-gen-all]', section).addEventListener('click', () => make(routes().map((_, i) => i)));
  ideasEl.addEventListener('click', (e) => { const b = e.target.closest('[data-gen]'); if (b) make([+b.dataset.gen]); });

  const conceptsEl = $('[data-concepts]', section);
  const status = $('[data-make-status]', section);
  const foot = $('[data-make-foot]', section);
  const title = $('[data-make-title]', section);
  const LINES = ['Reading the brief', 'Holding each route to one idea', 'Setting the type', 'Placing the product', 'Refitting every size'];
  const szpick = $('[data-szpick]', section);

  const card = (r, i) => `
    <article class="concept" data-i="${i}">
      <div class="concept__stage">
        <div class="concept__frame ${state.size}" data-frame>
          ${state.made.has(i) ? cad(r, state.brand, CATEGORIES[state.cat].obj, state.size) : `<button class="concept__wait" type="button" data-more="${i}"><span>0${i + 1}</span>${esc(r.name)}<em>Make it</em></button>`}
          <canvas class="concept__noise" aria-hidden="true"></canvas>
          <span class="concept__scan" aria-hidden="true"></span>
        </div>
      </div>
      <div class="concept__meta"><h4>${esc(r.name)}</h4><p>${esc(r.angle)}</p></div>
    </article>`;

  szpick.addEventListener('click', (e) => {
    const b = e.target.closest('[data-size-btn]'); if (!b) return;
    const size = b.dataset.sizeBtn; state.size = size;
    $$('[data-size-btn]', szpick).forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    $$('[data-frame]', conceptsEl).forEach((frame) => {
      frame.className = `concept__frame ${size}`;
      const c = $('.cad', frame); if (!c) return;
      c.classList.remove('k-11', 'k-45', 'k-916', 'k-191', 'k-169'); c.classList.add(size);
      c.classList.remove('refit'); void c.offsetWidth; c.classList.add('refit');
    });
  });

  let run = 0;
  const make = async (which) => {
    const id = ++run;
    which.forEach((i) => state.made.add(i));
    conceptsEl.innerHTML = routes().map(card).join('');
    foot.hidden = true;
    title.textContent = which.length > 1 ? 'Making your concepts' : 'Making your concept';
    go('make');
    if (still) { done(); return; }
    let k = 0;
    const lines = setInterval(() => { status.textContent = `${LINES[Math.min(k++, LINES.length - 1)]}…`; }, 420);
    status.textContent = `${LINES[0]}…`;
    await Promise.all(which.map(async (i, n) => {
      const art = $(`[data-i="${i}"]`, conceptsEl);
      const frame = $('[data-frame]', art);
      const canvas = $('canvas', frame);
      const ad = $('.cad', frame);
      art.classList.add('is-making');
      canvas.style.visibility = 'visible'; canvas.style.opacity = '1';
      ad.classList.add('hold');
      await wait(n * 350);
      frame.classList.add('scan');
      await dither(canvas, routes()[i].pal, 1.3);
      canvas.style.opacity = '0';
      ad.classList.remove('hold'); ad.classList.add('reveal');
      await wait(400);
      art.classList.remove('is-making'); frame.classList.remove('scan');
      canvas.style.visibility = 'hidden';
    }));
    clearInterval(lines);
    if (id === run) done();
  };
  const done = () => {
    const n = state.made.size, all = routes().length;
    status.textContent = n === all ? 'Every route, every size' : 'Make the rest any time';
    title.textContent = `Concepts for ${state.brand}`;
    foot.hidden = false;
    const r = title.getBoundingClientRect();
    burst(r.left + Math.min(r.width, 320), r.top + 10, 16);
  };
  conceptsEl.addEventListener('click', (e) => { const more = e.target.closest('[data-more]'); if (more) make([+more.dataset.more]); });
  $('[data-restart]', section).addEventListener('click', () => { state.made.clear(); go('brief'); });

  $('[data-editable]', section).addEventListener('click', () => {
    const f = document.querySelector('[data-form]'); if (!f) return;
    let note = f.querySelector('input[name="brief"]');
    if (!note) { note = document.createElement('input'); note.type = 'hidden'; note.name = 'brief'; f.appendChild(note); }
    const names = [...state.made].map((i) => routes()[i].name).join(', ');
    note.value = `${state.brand}: ${state.text} | Routes liked: ${names}`;
    f.classList.add('is-from-try');
    const from = f.querySelector('[data-from-try]');
    if (from) from.textContent = `We’ll bring your ${state.brand} brief and the routes you liked to the first call.`;
  });
}
