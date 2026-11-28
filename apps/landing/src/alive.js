import { $, $$, clamp, still, burst, FRUIT, esc } from './util.js';

// Small things that make the page feel alive: the hero headline rises word by word once on load, buttons lean
// toward the pointer, a fruit-coloured scroll line, a price that ticks down, a pop on every press.
// Nothing waits for the scroll to show itself: content is always there.
export function alive({ concepts = [] } = {}) {
  // the hero headline rises word by word, once, on load
  $$('[data-enter]').forEach((h) => {
    const html = h.innerHTML.replace(/\s+/g, ' ').trim();
    const wrap = (s) => s.split(' ').filter(Boolean).map((w) => (w.startsWith('<br') ? w : `<span class="w"><span>${w}</span></span>`)).join(' ');
    // keep <em> runs together but split the words inside them; the spaces between runs stay
    h.innerHTML = html.split(/(<em>.*?<\/em>)/).map((part) => part.trim()).filter(Boolean)
      .map((part) => (part.startsWith('<em>') ? `<em>${wrap(part.slice(4, -5))}</em>` : wrap(part))).join(' ');
    $$('.w > span', h).forEach((s, i) => s.style.setProperty('--i', i));
  });
  const enter = () => $$('[data-enter]').forEach((el) => el.classList.add('in'));
  if (still) enter(); else requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(enter, 120)));

  // the scroll line under the nav
  const line = $('[data-progress]');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = `scaleX(${clamp(scrollY / Math.max(1, max))})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (still) return;
  const fine = matchMedia('(pointer:fine)').matches;

  // buttons lean toward the pointer
  if (fine) $$('[data-magnet]').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  // the founding price ticks down from the full price when it comes into view
  const price = $('[data-count]');
  if (price) {
    const from = +price.dataset.from, to = +price.dataset.to;
    price.textContent = '$' + from;
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return; obs.disconnect();
      const t0 = performance.now();
      const step = (now) => {
        const k = clamp((now - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
        price.textContent = '$' + Math.round(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step);
        else { price.parentElement.classList.add('landed'); const r = price.getBoundingClientRect(); burst(r.right, r.top + r.height / 2, 16); }
      };
      setTimeout(() => requestAnimationFrame(step), 350);
    }, { threshold: 0.6 }).observe(price);
  }

  // a little pop on every chip and button press
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn,.chip-r,.seg__opt,.schip,.cchip,.fchap button,summary');
    if (!b) return;
    b.classList.remove('pressed'); void b.offsetWidth; b.classList.add('pressed');
  });
}
