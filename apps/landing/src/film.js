import { $, $$, clamp, lerp, ease, still, burst } from './util.js';
import { swap } from './brand.js';

// The product film. Until the real screen recording exists it is played in code: the app at 1280 x 720,
// five chapters, a pointer that moves and clicks. Put a file at public/v6/media/dazbee-film.mp4 and the
// player uses that instead (with its own poster at dazbee-film.jpg if there is one).
const D = 5.6; // seconds per chapter
const DW = 1280, DH = 720;

export function film(section) {
  if (!section) return;
  const scr = $('[data-fscreen]', section);
  const app = $('[data-fapp]', section);
  const cur = $('[data-fcursor]', section);
  const chaps = $$('[data-fchap] li', section);
  const time = $('[data-ftime]', section);
  const toggle = $('[data-ftoggle]', section);
  const big = $('[data-fplay]', section);
  const wipe = $('[data-fwipe]', section);
  const now = $('[data-fnow]', section);
  const layers = $$('.fs', app);
  const N = layers.length;
  const typed = $$('[data-type]', app).map((el) => ({ el, text: el.dataset.type, orig: el.dataset.type }));
  document.addEventListener('dz:brand', (e) => typed.forEach((x) => { x.text = swap(x.orig, e.detail.name); }));
  let t = 0, playing = false, last = 0, ch = -1, raf = 0, seen = false;

  // fit the 1280 x 720 app into the player
  const fit = () => { app.style.transform = `scale(${scr.clientWidth / DW})`; };
  new ResizeObserver(fit).observe(scr);

  // the real film, when there is one
  fetch('/v6/media/dazbee-film.mp4', { method: 'HEAD' }).then((r) => {
    if (!r.ok || !(r.headers.get('content-type') || '').includes('video')) return;
    const v = $('video', scr);
    v.src = '/v6/media/dazbee-film.mp4'; v.poster = '/v6/media/dazbee-film.jpg';
    v.hidden = false; app.hidden = true; section.classList.add('real');
    v.play().catch(() => {});
  }).catch(() => {});

  // where the pointer goes in each chapter: [time 0..1, target selector or [x,y], click?]
  const PATH = [
    [[0, [1100, 640]], [0.62, '.f-go'], [0.8, '.f-go', true], [1, '.f-go']],
    [[0, [700, 520]], [0.45, '.fcard:nth-child(3)'], [0.75, '.fcard:nth-child(4) .ftag'], [1, '.fcard:nth-child(4) .ftag']],
    [[0, [640, 600]], [0.35, '.fsz-edit'], [0.45, '.fsz-edit', true], [1, [820, 640]]],
    [[0, [1000, 650]], [0.5, '.f-approve'], [0.6, '.f-approve', true], [1, [1060, 600]]],
    [[0, [900, 640]], [0.55, '.f-send'], [0.65, '.f-send', true], [1, [1120, 660]]],
  ];
  // things that happen at a moment in a chapter
  const EVENTS = [
    [[0.25, (l) => l.classList.add('e-kit')], [0.82, (l) => l.classList.add('e-go')]],
    [[0.05, (l) => l.classList.add('e-cards')], [0.55, (l) => l.classList.add('e-flag')]],
    [[0.08, (l) => l.classList.add('e-fan')], [0.46, (l) => l.classList.add('e-edit')]],
    [[0.1, (l) => l.classList.add('e-msg')], [0.62, (l, at) => { l.classList.add('e-ok'); pop('.f-approve'); }]],
    [[0.05, (l) => l.classList.add('e-rows')], [0.66, (l) => l.classList.add('e-sent')]],
  ];
  const pop = (sel) => { const el = $(sel, app); if (!el) return; const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 22); };
  const fired = new Set();

  const point = (target) => {
    if (Array.isArray(target)) return target;
    const el = $(target, layers[ch]) || $(target, app);
    if (!el) return [DW / 2, DH / 2];
    const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width / DW;
    return [(r.left - a.left + r.width / 2) / s, (r.top - a.top + r.height / 2) / s];
  };

  const enter = (i) => {
    ch = i; fired.clear();
    layers.forEach((l, j) => {
      l.classList.toggle('on', j === i);
      if (j === i) { l.className = 'fs on ' + (l.dataset.base || ''); }
    });
    const first = !section.style.getPropertyValue('--chap');
    chaps.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('past', j < i); });
    // each chapter has its own fruit colour: the frame's shadow takes it and a bar of it sweeps across the cut
    const col = getComputedStyle(chaps[i]).getPropertyValue('--c').trim();
    section.style.setProperty('--chap', col);
    if (now) now.textContent = `${String(i + 1).padStart(2, '0')}  ${$('span', chaps[i]).textContent}`;
    if (wipe && !first && !still) { wipe.style.background = col; wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); }
    typed.forEach((x) => { if (layers[i].contains(x.el)) x.el.textContent = ''; });
  };

  const render = () => {
    const i = Math.min(N - 1, Math.floor(t / D));
    if (i !== ch) enter(i);
    const lt = clamp((t - i * D) / D);
    const layer = layers[i];
    // typing
    typed.forEach((x) => {
      if (!layer.contains(x.el)) return;
      const a = +(x.el.dataset.at || 0), b = +(x.el.dataset.to || 0.6);
      x.el.textContent = x.text.slice(0, Math.round(x.text.length * clamp((lt - a) / (b - a))));
    });
    // events
    EVENTS[i].forEach(([at, fn], k) => { if (lt >= at && !fired.has(k)) { fired.add(k); fn(layer); } });
    // pointer
    const P = PATH[i];
    let k = 0; while (k < P.length - 2 && lt > P[k + 1][0]) k++;
    const [t0, a0] = P[k], [t1, a1, click] = P[k + 1];
    const e = ease(clamp((lt - t0) / Math.max(0.001, t1 - t0)));
    const p0 = point(a0), p1 = point(a1);
    cur.style.transform = `translate(${lerp(p0[0], p1[0], e)}px,${lerp(p0[1], p1[1], e)}px)`;
    cur.classList.toggle('down', !!click && lt > t1 - 0.03 && lt < t1 + 0.04);
    // bar + clock
    chaps.forEach((c, j) => c.style.setProperty('--p', j < i ? 1 : j === i ? lt.toFixed(3) : 0));
    const s = Math.floor(t);
    time.textContent = `0:${String(s).padStart(2, '0')} / 0:${String(Math.round(N * D)).padStart(2, '0')}`;
  };

  const loop = (now) => {
    if (!playing) return;
    t += clamp((now - last) / 1000, 0, 0.1); last = now;
    if (t >= N * D) { t = 0; ch = -1; }
    render();
    raf = requestAnimationFrame(loop);
  };
  const play = () => {
    if (playing) return;
    playing = true; section.classList.add('playing'); section.classList.remove('paused');
    toggle.setAttribute('aria-label', 'Pause'); last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const pause = () => {
    playing = false; cancelAnimationFrame(raf);
    section.classList.remove('playing'); section.classList.add('paused');
    toggle.setAttribute('aria-label', 'Play');
  };
  let user = false;
  toggle.addEventListener('click', () => { user = true; playing ? pause() : play(); });
  big.addEventListener('click', () => { user = true; play(); });
  chaps.forEach((c, j) => $('button', c).addEventListener('click', () => { user = true; t = j * D + 0.001; ch = -1; render(); play(); }));

  render();
  if (still) { pause(); return; }
  // plays when it's on screen (like a muted video), stops when it isn't
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { if (!user || !seen) play(); seen = true; }
    else if (playing) { pause(); user = false; }
  }, { threshold: 0.45 }).observe(scr);
}
