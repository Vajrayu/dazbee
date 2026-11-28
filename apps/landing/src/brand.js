import { $, $$, esc, still } from './util.js';

// Your brand everywhere: once someone types their client's brand in Try it, every ad and mention of the
// demo brand on the page switches to theirs (the ads in the buyer section, the film, the laptop in the hero,
// how it works, the loop). "Back to Brimble" puts it back.
const DEMO = 'Brimble';
let nodes = null;
let current = DEMO;

const collect = () => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (/brimble/i.test(n.nodeValue) && !n.parentElement.closest('script,style,.try,.foot,[data-brand-keep]')
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  while (walk.nextNode()) out.push([walk.currentNode, walk.currentNode.nodeValue]);
  return out;
};

export const swap = (text, name = current) => text.replace(/Brimble/g, () => name).replace(/brimble/g, () => name.toLowerCase());

export function setBrand(name) {
  name = (name || '').trim().slice(0, 24) || DEMO;
  if (!nodes) nodes = collect();
  current = name;
  nodes.forEach(([n, orig]) => { if (n.isConnected) n.nodeValue = swap(orig, name); });
  document.dispatchEvent(new CustomEvent('dz:brand', { detail: { name, wordmark: name === DEMO ? 'brimble' : name.toLowerCase() } }));
  toast(name);
}
export const brandNow = () => current;

let tEl = null, tTimer = 0;
function toast(name) {
  if (!tEl) {
    tEl = document.createElement('div');
    tEl.className = 'brand-toast';
    tEl.setAttribute('role', 'status');
    document.body.appendChild(tEl);
    tEl.addEventListener('click', (e) => { if (e.target.closest('[data-brand-back]')) setBrand(DEMO); });
  }
  clearTimeout(tTimer);
  tEl.innerHTML = name === DEMO
    ? `<span>Back to <b>${esc(DEMO)}</b>, the demo brand.</span>`
    : `<span>Every ad on this page now says <b>${esc(name)}</b>.</span><button type="button" data-brand-back>Back to ${esc(DEMO)}</button>`;
  tEl.classList.remove('in'); void tEl.offsetWidth; tEl.classList.add('in');
  tTimer = setTimeout(() => tEl.classList.remove('in'), name === DEMO ? 2600 : 9000);
}
