export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// the fruit colours of the tree, used for the little bursts and the marquee
export const FRUIT = ['#ff4f2b', '#ffc21a', '#2443f0', '#16a06a', '#ff7eb0', '#ff8a1f', '#c8f04a', '#5cc2ff'];

// a small burst of coloured bits from a point on the page (client coordinates)
export function burst(x, y, n = 18, colors = FRUIT) {
  if (still) return;
  const box = document.createElement('div');
  box.className = 'burst';
  box.style.left = x + 'px'; box.style.top = y + 'px';
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i');
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = 40 + Math.random() * 70;
    b.style.setProperty('--x', `${Math.cos(a) * d}px`);
    b.style.setProperty('--y', `${Math.sin(a) * d - 20}px`);
    b.style.setProperty('--r', `${Math.random() * 360}deg`);
    b.style.background = colors[i % colors.length];
    if (i % 3 === 0) b.style.borderRadius = '50%';
    box.appendChild(b);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1100);
}

// wrap each word in a span so it can rise on its own
export const words = (t) => esc(t).split(' ').map((w, i) => `<i style="--d:${i}">${w}</i>`).join(' ');
