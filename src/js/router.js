/* One part of the hub is shown at a time. Hidden parts stay in the page as hidden="until-found", so the browser's own
   Find still reaches them, and every old link such as #sql keeps working. */
import {all, byId, markScrollable} from './dom.js';
import {layout} from './i18n.js';
import {progress, save} from './store.js';

const routeListeners = [];
export const onRoute = f => routeListeners.push(f);
export const partOf = id => layout.parts.find(p => 'part-' + p.id === id || p.sections.includes(id)) ?? null;
let here = {part: null, section: 'home'};
export const current = () => here;

function unhide(part) {
  byId('home').hidden = part !== null;
  for (const p of layout.parts) {
    const e = byId('part-' + p.id);
    if (p === part) e.removeAttribute('hidden'); else e.setAttribute('hidden', 'until-found');
  }
}
/** Show the part that holds `id` (a section, a part, or anything inside a section) and scroll to it. */
export function show(id, {scroll = true, focus = false} = {}) {
  const target = byId(id) ?? byId('home');
  const section = target.closest('#parts section'), part = partOf(section?.id ?? target.id);
  here = {part, section: section?.id ?? part?.sections[0] ?? 'home'};
  unhide(part);
  if (part) { progress.last = here.section; save() }
  for (const f of routeListeners) f(here);
  markScrollable();
  if (scroll) {
    if (section) target.scrollIntoView(); else scrollTo(0, 0);
  }
  if (focus) {
    const heading = (section ?? target).querySelector('h1, h2') ?? target;
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
}
export function go(id) {
  if (location.hash !== '#' + id) {
    try { history.pushState(null, '', '#' + id) } catch { /* sandboxed frame: the address stays, the page still moves */ }
  }
  show(id, {focus: true});
}
function fromAddress() {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id) } catch { /* a malformed address such as #% shows the home page */ }
  show(id || 'home');
}

export function startRouter() {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const id = a.getAttribute('href').slice(1);
    if (id === 'main' || !byId(id)) return;   // the skip link works as a plain link
    e.preventDefault();
    go(id);
  });
  addEventListener('popstate', fromAddress);
  addEventListener('hashchange', fromAddress);
  byId('parts').addEventListener('beforematch', e => {   // the browser's Find hit a hidden part
    const part = e.target.closest('.part');
    if (part) show(part.id, {scroll: false});
  });
  let closed = [];
  addEventListener('beforeprint', () => {
    for (const p of all('#parts > .part')) p.removeAttribute('hidden');
    byId('home').hidden = false;
    closed = all('details:not([open])');
    for (const d of closed) d.open = true;
  });
  addEventListener('afterprint', () => { for (const d of closed) d.open = false; unhide(here.part) });
  fromAddress();
}

/** Keep `here.section` in step with scrolling. */
export function followScroll() {
  const line = 160;
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting || !here.part) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      if (!here.part) return;
      const seen = here.part.sections.filter(id => byId(id).getBoundingClientRect().top <= line);
      const section = seen.at(-1) ?? here.part.sections[0];
      if (section === here.section) return;
      here = {...here, section};
      progress.last = section;
      save();
      for (const f of routeListeners) f(here);
    });
  }, {passive: true});
}
