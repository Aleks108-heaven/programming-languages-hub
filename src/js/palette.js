/* Search over everything in the hub, opened with Ctrl+K, Cmd+K or "/". */
import {all, byId, esc} from './dom.js';
import {content, layout, t} from './i18n.js';
import {title} from './nav.js';
import {go} from './router.js';

let index = null, hits = [], active = 0;
export const forgetIndex = () => { index = null };
const plain = html => { const e = document.createElement('div'); e.innerHTML = html; return e.textContent };

function buildIndex() {
  const out = layout.parts.flatMap(p => p.sections.map(id => ({
    id, title: title(id), where: t('part_' + p.id),
    text: [...byId(id).querySelectorAll('p, li, td, th, h3, h4, figcaption, pre, dd, dt, summary, label')].map(e => e.textContent).join(' ').replace(/\s+/g, ' '),
  })));
  for (const [term, meaning] of content().glossary) out.push({id: 'glossary', title: term, where: title('glossary'), text: plain(meaning)});
  for (const row of content().languages) out.push({id: 'langs', title: row[0], where: title('langs'), text: row.slice(1).map(plain).join(' ')});
  for (const v of content().vulns) out.push({id: 'vulnlab', title: plain(v.name), where: title('vulnlab'), text: `${v.cwe} ${plain(v.what)}`});
  return out.map(x => ({...x, t: x.title.toLowerCase(), x: x.text.toLowerCase()}));
}
/** Every word must match. A hit in the title beats a hit in the text, and the start of a word beats the middle. */
export function rank(entries, query, limit = 12) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const score = e => {
    let sum = 0;
    for (const w of words) {
      const at = e.t.indexOf(w);
      if (at === 0) sum += 12; else if (at > 0) sum += /[\s(/-]/.test(e.t[at - 1]) ? 8 : 5; else if (e.x.includes(w)) sum += 1; else return 0;
    }
    return e.t === words.join(' ') ? sum + 10 : sum;
  };
  return entries.map(e => [score(e), e]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, e]) => e);
}
function mark(text, words) {
  const pattern = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return text.split(new RegExp(`(${pattern})`, 'gi')).map((s, i) => i % 2 ? `<mark>${esc(s)}</mark>` : esc(s)).join('');
}
function excerpt(e, words) {
  const at = Math.max(0, Math.min(...words.map(w => e.x.indexOf(w)).filter(i => i >= 0), e.x.length) - 40);
  const from = at >= e.text.length ? 0 : at;
  return (from ? '…' : '') + e.text.slice(from, from + 130) + (from + 130 < e.text.length ? '…' : '');
}
function draw() {
  const query = byId('q').value.trim(), words = query.toLowerCase().split(/\s+/).filter(Boolean);
  index ??= buildIndex();
  hits = query ? rank(index, query) : layout.parts.map(p => ({id: 'part-' + p.id, title: t('part_' + p.id), where: '', text: t('partsum_' + p.id), x: ''}));
  active = 0;
  byId('hits').innerHTML = hits.map((h, i) => `<div role="option" id="hit-${i}" data-i="${i}" aria-selected="${i === 0}"><strong>${words.length ? mark(h.title, words) : esc(h.title)}</strong>` +
    `<small>${esc(h.where)}</small><span>${words.length ? mark(excerpt(h, words), words) : esc(h.text)}</span></div>`).join('');
  byId('qMsg').textContent = query ? (hits.length ? t('searchHits', {n: hits.length}) : t('searchNone')) : t('searchHint');
  point();
}
function point() {
  for (const e of all('#hits [role=option]')) e.setAttribute('aria-selected', String(Number(e.dataset.i) === active));
  const e = byId('hit-' + active);
  if (e) { byId('q').setAttribute('aria-activedescendant', e.id); e.scrollIntoView({block: 'nearest'}) } else byId('q').removeAttribute('aria-activedescendant');
}
function choose(i) {
  const h = hits[i];
  if (!h) return;
  byId('palette').close();
  go(h.id);
}
export function startPalette() {
  const dialog = byId('palette'), input = byId('q');
  const open = () => { if (dialog.open) return; input.value = ''; dialog.showModal(); draw(); input.focus() };
  byId('searchBtn').addEventListener('click', open);
  byId('qClose').addEventListener('click', () => dialog.close());
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName ?? '');
    if (((e.ctrlKey || e.metaKey) && e.code === 'KeyK') || (e.key === '/' && !typing)) { e.preventDefault(); open() }   // e.code: works on a Cyrillic layout too
  });
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => {
    const step = {ArrowDown: 1, ArrowUp: -1}[e.key];
    if (step && hits.length) { e.preventDefault(); active = (active + step + hits.length) % hits.length; point() }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active) }
  });
  byId('hits').addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) choose(Number(o.dataset.i)) });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() });
}
