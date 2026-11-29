import { SCENE } from './scene.js';
import { $, $$, clamp, lerp, ease, still, esc } from './util.js';
import { CONCEPTS } from './studio.js';

// The hero. Scroll down once: the camera moves into the laptop and its screen becomes the site.
// After that the tree stays parked behind the page, like a picture under a sheet of paper:
// scroll back to the top and the page slides off it (no zoom back out). Reload to play the move again.
export function hero() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const root = $('[data-hero]');
  const stage = $('[data-stage]');
  const scene = $('[data-scene]');
  const img = $('[data-scene-img]');
  const screen = $('[data-screen]');
  const app = $('[data-app]');
  const copy = $('[data-hero-copy]');
  const hint = $('[data-hint]');
  const haze = $('[data-haze]');
  const nav = $('[data-nav]');
  const site = $('[data-site]');
  const tagsEl = $('[data-tags]');
  const dark = SCENE.ink === 'light';
  // on wide screens the page is a sheet lying on the tree, so the tree stays drawn around it
  const wide = matchMedia('(min-width:1760px)');

  img.src = SCENE.src;
  img.width = SCENE.w; img.height = SCENE.h;
  scene.style.width = SCENE.w + 'px';
  scene.style.height = SCENE.h + 'px';
  root.classList.add(dark ? 'ink-light' : 'ink-dark');
  const closing = $('[data-closing-img]');
  if (closing) closing.src = SCENE.src;
  document.documentElement.style.setProperty('--scene-sm', `url(${SCENE.small})`);

  const Q = SCENE.screen.quad || (({ x, y, w, h }) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]])(SCENE.screen);
  const BX = Math.min(...Q.map((q) => q[0])), BY = Math.min(...Q.map((q) => q[1]));
  const BW = Math.max(...Q.map((q) => q[0])) - BX, BH = Math.max(...Q.map((q) => q[1])) - BY;
  const SW = 1440;
  const SH = Math.round(SW * BH / BW);
  screen.style.height = SH + 'px';
  const cx = BX + BW / 2, cy = BY + BH / 2;

  function warp(w, h, d) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = d;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
    const d2 = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
    return `matrix3d(${a / w},${d2 / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
  }

  // Buyer tags hang from the tree's fruit. On the first scroll they come off the branches and fly into the
  // laptop, each one landing on the concept written for that buyer. Click one to go straight to its ad.
  // One entry per hanging spot in the scene: [concept, card in the laptop]. Left branches feed the left of the
  // grid and right branches the right, so no two paths cross. The last one lands on the card still drafting.
  // Glass pills float in the air around the tree: [concept, card in the laptop, x, y as a share of the window].
  // Left pills feed the left of the grid, right pills the right; the extra buyers go to the card still drafting.
  const TAGS = [
    [0, 0, 0.09, 0.2], [6, 5, 0.86, 0.17], [1, 1, 0.17, 0.35], [3, 5, 0.94, 0.29], [5, 3, 0.07, 0.49], [2, 2, 0.91, 0.42],
    [8, 4, 0.21, 0.6], [4, 5, 0.8, 0.55], [13, 5, 0.1, 0.72], [9, 5, 0.9, 0.68], [7, 5, 0.29, 0.81], [15, 5, 0.72, 0.8],
  ];
  const cards = $$('.cc', app);
  let tags = [];
  if (tagsEl) {
    tagsEl.innerHTML = TAGS.map(([k], i) => {
      const c = CONCEPTS[k];
      return `<button type="button" class="htag" data-k="${k}" style="--d:${(-i * 1.37) % 6}s;--i:${i}" aria-label="See the ad for ${esc(c.who.toLowerCase())}"><i class="htag-sw"><span class="htag-card">${esc(c.who)}</span></i></button>`;
    }).join('');
    tags = $$('.htag', tagsEl).map((el, i) => {
      const [k, n, fx, fy] = TAGS[i];
      const card = cards[n], c = CONCEPTS[k];
      if (card && !card.style.getPropertyValue('--hc')) card.style.setProperty('--hc', c.tone);
      const cap = card && card.classList.contains('drafting') ? $('figcaption', card) : null;
      return { el, fx, fy, i, card, n, cap, capText: cap && cap.textContent, capHit: `Drafting for ${c.who.toLowerCase()}\u2026` };
    });
    if (!still) tagsEl.classList.add('enter');
  }
  // where a card sits inside the app, in the app's own pixels
  const offIn = (el) => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let n = el; n && n !== app; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
  let copyBoxes = [];
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  function fitTags() {
    // hide any tag that would sit on the words or off the screen
    copyBoxes = $$('h1, .lede, .ctas, .eyebrow, .price-note', root).map((el) => { const r = el.getBoundingClientRect(); return { left: r.left - 14, right: r.right + 14, top: r.top - 14, bottom: r.bottom + 14 }; });
    tags.forEach((t) => { t.slot = t.card ? offIn(t.card) : [SW / 2, SH / 2]; t.cw = t.card ? t.card.offsetWidth : 300; t.tw = t.el.firstElementChild.offsetWidth || 150; });
  }
  function placeTags(p, tx, ty, s, d) {
    if (!tags.length) return;
    const { vw, vh } = geo;
    tags.forEach((t) => {
      const x0 = t.fx * vw, y0 = t.fy * vh;
      if (p <= 0.001) {
        const sw = t.el.firstElementChild, w = sw.offsetWidth || 150, h = sw.offsetHeight || 60;
        const box = { left: x0 - w / 2, right: x0 + w / 2, top: y0 - h / 2, bottom: y0 + h / 2 };
        t.off = vw < 700 || box.left < 8 || box.right > vw - 8 || box.bottom > vh - 60 || box.top < 70 || copyBoxes.some((c) => hit(box, c));
        t.el.classList.toggle('off', t.off);
      }
      if (t.off) return;
      // the card in the laptop it lands on (the app is warped onto the screen, so map through its corners)
      const [u, v] = [t.slot[0] / SW, t.slot[1] / SH];
      const top = [lerp(d[0][0], d[1][0], u), lerp(d[0][1], d[1][1], u)], bot = [lerp(d[3][0], d[2][0], u), lerp(d[3][1], d[2][1], u)];
      const x1 = lerp(top[0], bot[0], v), y1 = lerp(top[1], bot[1], v);
      // they leave one after another and land while the screen is big enough to see them arrive
      const k = clamp((p - (0.04 + t.i * 0.025)) / 0.32), e = ease(k);
      const shown = Math.hypot(d[1][0] - d[0][0], d[1][1] - d[0][1]) * (t.cw / SW);
      const sc = lerp(1, clamp(shown / t.tw, 0.15, 1), e);
      if (t.card && k >= 1 && !t.landed) { t.landed = true; t.card.classList.add('hit'); if (t.cap) t.cap.textContent = t.capHit; }
      if (t.card && k < 1 && t.landed) { t.landed = false; if (!tags.some((o) => o.card === t.card && o.landed)) t.card.classList.remove('hit'); if (t.cap) t.cap.textContent = t.capText; }
      t.el.style.transform = `translate3d(${lerp(x0, x1, e)}px,${lerp(y0, y1, e)}px,0) scale(${sc})`;
      t.el.style.opacity = String(1 - clamp((k - 0.72) / 0.28));
      t.el.classList.toggle('flying', k > 0);
    });
  }

  let geo = null;
  function measure() {
    const vw = stage.clientWidth, vh = stage.clientHeight;
    const s0 = Math.max(vw / SCENE.w, vh / SCENE.h);
    const ox = (vw - SCENE.w * s0) / 2;
    const oy = (vh - SCENE.h * s0) * 0.85;
    const s1 = Math.max(vw / BW, vh / BH) * 1.01;
    geo = { vw, vh, s0, s1, p0x: ox + cx * s0, p0y: oy + cy * s0 };
    fitTags();
  }

  function frame(p) {
    const { vw, vh, s0, s1, p0x, p0y } = geo;
    // the move ends as soon as the screen fills the window, and the page takes over right there
    const e = ease(clamp((p - 0.03) / 0.69));
    const s = s0 * Math.pow(s1 / s0, e);
    const px = lerp(p0x, vw / 2, e), py = lerp(p0y, vh / 2, e);
    const tx = px - cx * s, ty = py - cy * s;
    scene.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`;
    const box = [[BX, BY], [BX + BW, BY], [BX + BW, BY + BH], [BX, BY + BH]];
    const d = Q.map((q, i) => [tx + lerp(q[0], box[i][0], e) * s, ty + lerp(q[1], box[i][1], e) * s]);
    screen.style.transform = warp(SW, SH, d);
    placeTags(p, tx, ty, s, d);
    screen.style.borderRadius = `${lerp(4, 0, e) * SW / (BW * s)}px`;
    const c = clamp(p / 0.2);
    copy.style.opacity = String(1 - c);
    haze.style.opacity = String(1 - c);
    copy.style.transform = `translate3d(0,${-48 * c}px,0)`;
    copy.style.pointerEvents = c > 0.5 ? 'none' : '';
    hint.style.opacity = String(1 - clamp(p / 0.08));
    setNav(p > 0.16);
    app.style.opacity = String(1 - clamp((p - 0.71) / 0.06));
  }

  function setNav(solid) {
    nav.classList.toggle('solid', solid);
    nav.classList.toggle('on-dark', dark && !solid);
  }

  // parked: the tree sits still behind the page; r = how much of it the page covers (0 = all tree, 1 = all page)
  let rested = false;
  function rest() {
    const vh = stage.clientHeight;
    const r = clamp(window.scrollY / vh);
    stage.style.setProperty('--park', r.toFixed(4));
    stage.style.visibility = r >= 1 && !wide.matches ? 'hidden' : '';
    const c = clamp(r / 0.45);
    copy.style.opacity = String(1 - c);
    haze.style.opacity = String(1 - c * 0.6);
    copy.style.transform = `translate3d(0,${-30 * c}px,0)`;
    copy.style.pointerEvents = c > 0.5 ? 'none' : '';
    hint.style.opacity = String(1 - clamp(r / 0.1));
    if (tagsEl) { tagsEl.style.opacity = String(1 - c); tagsEl.style.visibility = c >= 1 ? 'hidden' : ''; }
    setNav(r > 0.9);
  }

  function finish() {
    if (rested) return;
    rested = true;
    root.classList.add('rest');
    measure(); frame(0);
    window.scrollTo(0, stage.clientHeight);
    rest();
    site.classList.add('arrive');
    document.dispatchEvent(new CustomEvent('hero:done'));
  }

  function onScroll() {
    if (rested) { rest(); return; }
    const track = root.offsetHeight - stage.clientHeight;
    const p = clamp(window.scrollY / track);
    frame(p);
    if (p >= 0.78) finish();
  }

  measure(); frame(0);
  document.fonts && document.fonts.ready.then(() => { if (!rested || window.scrollY < 4) { measure(); rested ? (frame(0), rest()) : onScroll(); } });
  if (still) {
    // no move: the hero is a still picture at the top of the page
    rested = true;
    root.classList.add('rest', 'still');
    rest();
    window.addEventListener('scroll', rest, { passive: true });
    window.addEventListener('resize', () => { measure(); frame(0); rest(); });
    return { finish() {} };
  }
  let raf = 0;
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; onScroll(); }); }, { passive: true });
  window.addEventListener('resize', () => { measure(); if (rested) { frame(0); rest(); } else onScroll(); });

  // a tag goes straight to the ad written for that buyer
  if (tagsEl) tagsEl.addEventListener('click', (e) => {
    const t = e.target.closest('.htag'); if (!t) return;
    finish();
    document.dispatchEvent(new CustomEvent('dz:pick', { detail: { k: +t.dataset.k } }));
    requestAnimationFrame(() => document.getElementById('concepts').scrollIntoView({ behavior: 'smooth' }));
  });

  // links skip the move and go straight to the page
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (ev) => {
    const id = a.getAttribute('href').slice(1);
    if (!rested && id && id !== 'top') {
      ev.preventDefault(); finish();
      const t = document.getElementById(id);
      requestAnimationFrame(() => t && t.scrollIntoView({ behavior: 'smooth' }));
    }
    if (id === 'top' && rested) { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }));
  return { finish };
}
