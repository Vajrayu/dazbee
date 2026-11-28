import { $, $$, clamp, still, esc, words, burst } from './util.js';

// One brief, many buyers (Yuvaraj's sketch, 2026-11-28): sizes along the top, concepts down the left,
// and one big ad in the middle. Pick a concept: its colour washes in from the chip and the ad builds itself.
// Pick a size: the same ad stretches into it and the words refit. It plays on its own until someone touches it.

const B = '/v6/brimble/';
// tone = the section colour while this concept is on (always dark text on it)
export const CONCEPTS = [
  { k: 'swap', who: 'People cutting sugar', name: 'The swap', kind: 'photo', img: 'swap', pos: '64% 62%', bg: '#f6f1ea', fg: '#24140c', acc: '#e8412c',
    head: 'All the fizz. 3\u00a0g of sugar.', cta: 'Try the mixed pack', tone: '#ffc21a', for: 'people cutting sugar who still want the fizz', why: 'Leads with what they keep, not what they give up.' },
  { k: 'picnic', who: 'Picnic planners', name: 'The long lunch', kind: 'photo', img: 'picnic', pos: '52% 62%', bg: '#f3f1e4', fg: '#1d2a12', acc: '#2f7a2f',
    head: 'Pack it for the long lunch.', cta: 'Get the picnic pack', tone: '#c8f04a', for: 'people who buy for the plan, not the drink', why: 'Sells the afternoon. The can just comes along.' },
  { k: 'night', who: 'Designated drivers', name: 'Still in the round', kind: 'photo', img: 'night', pos: '42% 55%', bg: '#16120e', fg: '#fff4e6', acc: '#ff6a45',
    head: 'Not drinking tonight. Still in the round.', cta: 'Find it near you', tone: '#ff8a5c', for: 'people driving tonight who still want something good to hold at the bar', why: 'Nobody asks why. It looks like a real drink.' },
  { k: 'gym', who: 'Gym-goers', name: 'The cooldown', kind: 'pack', can: 'mint', shape: 'circle', bg: '#0f7a55', fg: '#eafff4', acc: '#7ee0b8',
    head: 'The cold one after the cooldown.', sticker: '3\u00a0g sugar', cta: 'Grab a mint', tone: '#7ee0b8', for: 'people who train and want a reward that fits', why: 'Hooks onto a habit they already have.' },
  { k: 'slump', who: 'Office workers', name: '3 PM', kind: 'type', can: 'yuzu', word: '3 PM', bg: '#ffc21a', fg: '#1b1b1b', acc: '#ff4f2b',
    head: 'calls for yuzu.', cta: 'Stock the desk', tone: '#ffe27a', for: 'desk workers who reach for something mid-afternoon', why: 'Names the exact moment they reach for a drink.' },
  { k: 'kitchen', who: 'Busy parents', name: 'Say yes', kind: 'photo', img: 'kitchen', pos: '46% 56%', bg: '#f7efe2', fg: '#22311d', acc: '#2f7a5b',
    head: 'The fizzy drink you can say yes to.', cta: 'Shop the family box', tone: '#8fd0ff', for: 'parents who want a treat they don’t have to ration', why: 'Turns the no into a yes.' },
  { k: 'host', who: 'Party hosts', name: 'Everyone gets one', kind: 'pack', can: 'berry', shape: 'burst', bg: '#d61f69', fg: '#fff0f5', acc: '#ffc21a',
    head: 'Everyone gets a fizz.', sticker: 'The mixed box', cta: 'Order the party box', tone: '#ff9cc2', for: 'hosts who think about the guest who isn’t drinking', why: 'Makes them the host who thought of everyone.' },
  { k: 'numbers', who: 'Calorie counters', name: 'Three grams', kind: 'stat', can: 'pear', big: '3\u00a0g', bg: '#fff4e2', fg: '#1b1b1b', acc: '#ff4f2b',
    head: 'of sugar a can. The fizz stays.', cta: 'See the label', tone: '#ffb27a', for: 'people who check the calories before the price', why: 'One number they can check for themselves.' },
  { k: 'botanical', who: 'Ingredient checkers', name: 'The short label', kind: 'photo', img: 'botanical', pos: '50% 60%', bg: '#f8efdc', fg: '#2f3f22', acc: '#5e8f1f',
    head: 'Mint, cucumber, lime. That’s the label.', cta: 'Read the label', tone: '#9ff0c9', for: 'people who read every ingredient', why: 'Nothing to look up, so nothing to doubt.' },
  { k: 'day31', who: 'Dry January finishers', name: 'Day 31', kind: 'type', can: 'pear', word: 'DAY 31', bg: '#ff4f2b', fg: '#fff4e2', acc: '#ffc21a',
    head: 'tastes like pear.', cta: 'Finish strong', tone: '#ff8a5c', for: 'people who made it through a dry January', why: 'Rewards the people who stuck with it.' },
  { k: 'mix', who: 'Home bartenders', name: 'Mix it', kind: 'pack', can: 'mint', shape: 'stripes', bg: '#2443f0', fg: '#ffffff', acc: '#7ee0b8',
    head: 'Mix it. Or don’t.', sticker: 'Mixes with anything', cta: 'Get mixing', tone: '#8fd0ff', for: 'people who make drinks at home', why: 'Fits the nights in and the nights out.' },
  { k: 'popart', who: 'Impulse buyers', name: 'Turned up', kind: 'photo', img: 'popart', pos: '46% 50%', bg: '#ffc21a', fg: '#3a0f1e', acc: '#e3245b',
    head: 'Raspberry, turned up.', cta: 'Get the berry can', tone: '#ff9cc2', for: 'people who buy on colour and mood', why: 'One loud colour that stops the thumb.' },
  { k: 'commute', who: 'Commuters', name: 'Ride home', kind: 'pack', can: 'yuzu', shape: 'dots', bg: '#1b1b1b', fg: '#ffc21a', acc: '#ffc21a',
    head: 'The ride home deserves a fizz.', sticker: 'Cold at the station', cta: 'Find it near you', tone: '#ffe27a', for: 'commuters deciding what to grab on the way home', why: 'Catches them at the moment they decide.' },
  { k: 'walk', who: 'Weekend hikers', name: 'Packs light', kind: 'pack', can: 'berry', shape: 'circle', bg: '#ff8a1f', fg: '#2a1206', acc: '#fff4e2',
    head: 'Packs light. Pops loud.', sticker: 'Fits any side pocket', cta: 'Pack a few', tone: '#ffb27a', for: 'people who plan the weekend outdoors', why: 'Speaks to the trip, not the drink.' },
  { k: 'flavour', who: 'Foodies', name: 'Yuzu', kind: 'type', can: 'yuzu', word: 'YUZU', bg: '#0b3d2c', fg: '#c8f04a', acc: '#ffc21a',
    head: 'Look it up after.', cta: 'Try something new', tone: '#c8f04a', for: 'people who always order the flavour they don’t know', why: 'Curiosity sells the first can.' },
  { k: 'curious', who: 'Light drinkers', name: 'Start with pear', kind: 'pack', can: 'pear', shape: 'burst', bg: '#ffe9d6', fg: '#3a1a10', acc: '#ff4f2b',
    head: 'Curious? Start with pear.', sticker: 'No lecture', cta: 'Start here', tone: '#ff9cc2', for: 'people trying a few nights off', why: 'An easy first step, with no lecture.' },
];
export const SIZES = [
  { k: 'f11', ar: '1:1', name: 'Feed', px: '1080 × 1080', r: 1, place: 'feed' },
  { k: 'f45', ar: '4:5', name: 'Feed', px: '1080 × 1350', r: 0.8, place: 'feed' },
  { k: 'st', ar: '9:16', name: 'Stories', px: '1080 × 1920', r: 9 / 16, place: 'story' },
  { k: 'rl', ar: '9:16', name: 'Reels', px: '1080 × 1920', r: 9 / 16, place: 'reel', video: true },
  { k: 'yt', ar: '16:9', name: 'YouTube', px: '1920 × 1080', r: 16 / 9, place: 'yt', video: true },
  { k: 'dp', ar: '1.91:1', name: 'Display', px: '1200 × 628', r: 1.91, place: 'display' },
  { k: 'mr', ar: '300×250', name: 'Display', px: '300 × 250', r: 1.2, place: 'display' },
];

const shapeOf = (r) => (r < 0.7 ? 'tall' : r < 0.95 ? 'port' : r < 1.3 ? 'sq' : 'wide');

export function adHTML(c, brand = 'brimble') {
  const can = c.can ? `<span class="x-can" style="--can:url(${B}can-${c.can}.webp)"><em>${esc(brand)}</em></span>` : '';
  let body = '';
  if (c.kind === 'photo') body = `<img class="x-img" src="${B}${c.img}.webp" alt="" style="object-position:${c.pos}"><i class="x-wash"></i><i class="x-washl"></i>`;
  if (c.kind === 'pack') body = `<i class="x-shape s-${c.shape}"></i>`;
  if (c.kind === 'type') body = `<b class="x-word" style="--len:${Math.max(3, c.word.length)}">${esc(c.word)}</b>`;
  if (c.kind === 'stat') body = `<b class="x-big">${esc(c.big)}</b>`;
  const sticker = c.sticker ? `<span class="x-sticker"><span>${esc(c.sticker)}</span></span>` : '';
  return `<div class="xad x-${c.kind}" style="--bg:${c.bg};--fg:${c.fg};--acc:${c.acc}">${body}${can}${sticker}
    <span class="x-brand">${esc(brand)}</span><b class="x-head">${words(c.head)}</b><span class="x-cta">${esc(c.cta)}</span></div>`;
}

export function studio(section) {
  if (!section) return;
  const card = $('[data-mixcard]', section);
  const cEl = $('[data-cchips]', section);
  const sEl = $('[data-schips]', section);
  const stage = $('[data-mstage]', section);
  const box = $('[data-madbox]', section);
  const note = $('[data-mnote]', section);
  const word = $('[data-mword]', section);
  const gate = $('[data-mgate]', section);
  const pauseBtn = $('[data-mpause]', section);
  const list = [...CONCEPTS];
  const st = { c: 0, s: 0, auto: !still, gate: false };
  let wordmark = 'brimble';
  document.addEventListener('dz:pick', (e) => { const i = list.findIndex((c) => c === CONCEPTS[e.detail.k]); if (i >= 0) { stopAuto(); clearInterval(timer); setTimeout(() => setConcept(i), 300); } });
  document.addEventListener('dz:brand', (e) => { wordmark = e.detail.wordmark; if (!st.gate) setConcept(st.c); });
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // a halftone corner, like a screen print: dots that shrink away from the middle, drawn once
  const halftone = () => {
    const N = 640, step = 15, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.fillStyle = 'rgba(22,23,27,.17)';
    g.translate(N / 2, N / 2); g.rotate(Math.PI / 12); g.translate(-N / 2, -N / 2);
    for (let y = -N * 0.2; y < N * 1.2; y += step) for (let x = -N * 0.2; x < N * 1.2; x += step) {
      const d = Math.hypot(x - N / 2, y - N / 2) / (N / 2); if (d >= 1) continue;
      const r = Math.pow(1 - d, 1.25) * step * 0.56; if (r < 0.5) continue;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    return cv.toDataURL();
  };
  try { card.style.setProperty('--halftone', `url(${halftone()})`); } catch (e) { /* no canvas: no halftone */ }

  const cchip = (c, i) => `<button type="button" class="cchip" role="radio" aria-checked="false" data-ci="${i}" style="--dot:${c.bg};--dot2:${c.acc}"><i></i><span>${esc(c.who)}</span></button>`;
  const drawChips = () => {
    cEl.innerHTML = list.map(cchip).join('') +
      `<button type="button" class="cchip cchip-more" data-more aria-haspopup="dialog"><i></i><span>Draft another</span></button>`;
  };
  drawChips();
  sEl.innerHTML = SIZES.map((s, i) => `<button type="button" class="schip" role="radio" aria-checked="false" data-si="${i}"><i style="--r:${s.r}"></i><b>${s.ar}</b><span>${s.name}</span></button>`).join('');

  // fit the ad inside the stage at the size's ratio
  const fit = () => {
    const s = SIZES[st.s];
    const W = stage.clientWidth, H = stage.clientHeight;
    let w = W, h = W / s.r;
    if (h > H) { h = H; w = H * s.r; }
    box.style.width = Math.round(w) + 'px';
    box.style.height = Math.round(h) + 'px';
  };
  new ResizeObserver(fit).observe(stage);

  const setSize = (i) => {
    st.s = i;
    const s = SIZES[i];
    box.dataset.shape = shapeOf(s.r);
    box.dataset.place = s.place;
    box.classList.toggle('video', !!s.video);
    $$('.schip', sEl).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-checked', String(j === i)); });
    const sz = $('.n-size', note);
    if (sz) sz.innerHTML = `<b>${s.ar}</b> ${s.name} <span>${s.px}</span>`;
    fit();
  };

  let wipeFrom = null;
  const setConcept = (i, from) => {
    if (st.gate) closeGate(false);
    st.c = i;
    const c = list[i];
    $$('.cchip', cEl).forEach((b, j) => { b.classList.toggle('on', j === i); if (b.hasAttribute('role')) b.setAttribute('aria-checked', String(j === i)); });
    card.style.setProperty('--tone', c.tone);
    const old = $$('.xad', box);
    box.insertAdjacentHTML('beforeend', adHTML(c, wordmark));
    const ad = box.lastElementChild;
    // the new ad washes in from the chip that was pressed (or from the left edge when it plays on its own)
    const r = box.getBoundingClientRect();
    const o = from || { x: r.left - 40, y: r.top + r.height / 2 };
    const ox = o.x - r.left, oy = o.y - r.top;
    // the circle has to reach the far corner of the ad from wherever it starts
    const rad = Math.max(...[[0, 0], [r.width, 0], [0, r.height], [r.width, r.height]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
    ad.style.setProperty('--ox', `${ox}px`);
    ad.style.setProperty('--oy', `${oy}px`);
    ad.style.setProperty('--rad', `${Math.ceil(rad) + 20}px`);
    if (!still) ad.classList.add('enter');
    setTimeout(() => old.forEach((n) => n.remove()), still ? 0 : 900);
    // the note pinned beside the ad: who it's for and why it works
    const s = SIZES[st.s];
    note.classList.remove('in'); void note.offsetWidth;
    note.innerHTML = `<i class="n-tape" aria-hidden="true"></i><h3>${esc(c.name)}</h3>
      <span class="k">Written for</span><p>${esc(cap1(c.for))}.</p>
      <span class="k">Why it works</span><p>${esc(c.why)}</p>
      <span class="n-size"><b>${s.ar}</b> ${s.name} <span>${s.px}</span></span>`;
    note.style.setProperty('--tilt', `${(i % 3 - 1) * 1.6 - 1.4}deg`);
    note.classList.add('in');
    // the buyer's name, printed huge behind everything
    word.classList.remove('in'); void word.offsetWidth;
    word.textContent = c.who; word.style.setProperty('--wl', c.who.length); word.classList.add('in');
  };

  const stopAuto = () => { if (st.auto) { st.auto = false; card.classList.remove('auto'); pauseBtn.hidden = true; } };

  // "Draft another" is the real thing: a blank ad for their own client, and a sign-up to get it drafted
  const ghost = () => `<div class="xad x-ghost"><span class="x-brand">your client</span><b class="x-head"><i></i><i></i><i></i></b><span class="x-cta">Their buyer</span></div>`;
  const openGate = (b) => {
    if (st.gate) { $('input', gate).focus(); return; }
    st.gate = true;
    $$('.cchip', cEl).forEach((x) => { x.classList.remove('on'); if (x.hasAttribute('role')) x.setAttribute('aria-checked', 'false'); });
    b.classList.add('on');
    box.insertAdjacentHTML('beforeend', ghost());
    const ad = box.lastElementChild, r = box.getBoundingClientRect(), rr = b.getBoundingClientRect();
    const ox = rr.left + rr.width / 2 - r.left, oy = rr.top + rr.height / 2 - r.top;
    ad.style.setProperty('--ox', `${ox}px`); ad.style.setProperty('--oy', `${oy}px`);
    ad.style.setProperty('--rad', `${Math.ceil(Math.max(...[[0, 0], [r.width, 0], [0, r.height], [r.width, r.height]].map(([x, y]) => Math.hypot(x - ox, y - oy)))) + 20}px`);
    if (!still) ad.classList.add('enter');
    stage.classList.add('gated');
    note.classList.add('away');
    word.textContent = 'Your buyer'; word.style.setProperty('--wl', 10); word.classList.remove('in'); void word.offsetWidth; word.classList.add('in');
    if (gate.showModal) gate.showModal(); else gate.setAttribute('open', '');
    $('input', gate).focus({ preventScroll: true });
  };
  const closeGate = (back = true) => {
    st.gate = false; if (gate.open) { if (gate.close) gate.close(); else gate.removeAttribute('open'); }
    stage.classList.remove('gated'); note.classList.remove('away');
    $$('.x-ghost', box).forEach((n) => n.remove());
    $('[data-more]', cEl).classList.remove('on');
    if (back) setConcept(st.c);
  };
  $('[data-mgate-x]', gate).addEventListener('click', () => { closeGate(); $('[data-more]', cEl).focus(); });
  gate.addEventListener('cancel', (e) => { e.preventDefault(); closeGate(); $('[data-more]', cEl).focus(); });
  // a click on the blurred page closes it; its links close it and go
  gate.addEventListener('click', (e) => {
    if (e.target === gate) { closeGate(); return; }
    if (e.target.closest('a')) closeGate(false);
  });
  $('[data-mgate-f]', gate).addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('input', gate), v = inp.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { inp.setAttribute('aria-invalid', 'true'); gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake'); inp.focus(); return; }
    inp.removeAttribute('aria-invalid');
    // carry the email to the sign-up form and finish there
    const form = document.querySelector('[data-form]');
    if (form) {
      form.elements.email.value = v;
      const from = form.querySelector('[data-from-try]');
      if (from) from.textContent = 'You asked to draft concepts for your own client. Add your name and agency to start.';
      const btn = e.submitter || $('button[type=submit]', gate), br = btn.getBoundingClientRect();
      burst(br.left + br.width / 2, br.top + br.height / 2, 22);
      setTimeout(() => {
        closeGate(false);
        document.getElementById('pricing').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
        setTimeout(() => form.elements.name.focus({ preventScroll: true }), still ? 0 : 700);
      }, still ? 0 : 350);
    }
  });
  cEl.addEventListener('click', (e) => {
    const b = e.target.closest('.cchip'); if (!b) return;
    if (b.hasAttribute('data-more')) { e.preventDefault(); stopAuto(); openGate(b); return; }
    if (!b.hasAttribute('data-ci')) return;
    stopAuto();
    const rr = b.getBoundingClientRect();
    setConcept(+b.dataset.ci, { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2 });
  });
  sEl.addEventListener('click', (e) => { const b = e.target.closest('.schip'); if (!b) return; stopAuto(); setSize(+b.dataset.si); });

  // arrows move through the chips like a radio group
  const keys = (el, sel, n, go) => el.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const items = $$(sel, el); const i = items.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); stopAuto();
    const j = (i + d + n()) % n(); items[j].focus(); go(j);
  });
  keys(cEl, '.cchip[data-ci]', () => list.length, (j) => setConcept(j));
  keys(sEl, '.schip', () => SIZES.length, (j) => setSize(j));

  // plays on its own while on screen, until someone picks something
  let timer = 0, n = 0;
  const step = () => {
    if (!st.auto) return;
    n++;
    if (n > 11) { stopAuto(); clearInterval(timer); return; }
    if (n % 3 === 0) setSize((st.s + 1) % SIZES.length);
    else setConcept((st.c + 1) % list.length);
  };
  new IntersectionObserver(([en]) => {
    clearInterval(timer);
    if (en.isIntersecting && st.auto) timer = setInterval(step, 5600);
  }, { threshold: 0.4 }).observe(card);
  section.addEventListener('pointerdown', (e) => { if (e.target.closest('.cchip,.schip')) stopAuto(); });
  pauseBtn.addEventListener('click', () => { stopAuto(); clearInterval(timer); });
  if (!st.auto) pauseBtn.hidden = true;

  if (st.auto) card.classList.add('auto');
  setSize(0);
  setConcept(0);
  return { list };
}
