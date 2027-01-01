/* Interface language. Every view reads its text through t() and content(). */
import {read, write} from './store.js';
const HUB = window.HUB;
export const layout = HUB.layout;
export const examples = HUB.examples;
export const shared = HUB.shared;
export const languages = Object.entries(HUB.names);

const known = l => typeof l === 'string' && Object.hasOwn(HUB.text, l);
function firstLanguage() {
  const saved = read('app-lang') ?? read('roles-lang');
  if (known(saved)) return saved;
  return (navigator.languages ?? [navigator.language ?? 'en']).map(l => l.slice(0, 2)).find(known) ?? 'en';
}
let chosen = firstLanguage();
export const language = () => chosen;
export function setLanguage(l) {
  if (!known(l)) return;
  chosen = l;
  write('app-lang', l);
}
export const content = () => HUB.text[chosen].data;
export const sectionHtml = id => HUB.text[chosen].sections[id];
export function t(key, values = {}) {
  const text = HUB.text[chosen].ui[key];
  if (text === undefined) throw new Error('Missing interface text: ' + key);
  return text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}
/** A date such as 2027-01-01, written the way the chosen language writes it. */
export const day = iso => new Intl.DateTimeFormat(chosen, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(iso + 'T00:00:00Z'));
/** Text in the page shell: data-t (content), data-t-label (aria-label and tooltip), data-t-ph (placeholder). */
export function translateShell() {
  document.documentElement.lang = chosen;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', t(e.dataset.tLabel));
  for (const e of document.querySelectorAll('[data-t-ph]')) e.placeholder = t(e.dataset.tPh);
}
