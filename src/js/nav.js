/* Contents list, part headers and footers, and the home page. */
import {all, byId, markScrollable, onTab, paintBars, tabs} from './dom.js';
import {codeBlock} from './codeblock.js';
import {content, examples, layout, sectionHtml, t} from './i18n.js';
import {current} from './router.js';
import {drawSummary, isDone, partProgress, readButton} from './study.js';
import {progress} from './store.js';

export const title = id => byId(id).querySelector('h2 .name').textContent.trim();
const partName = p => t('part_' + p.id);

/** All sections are rendered once per language; the router decides which part is visible. */
export function drawParts() {
  byId('parts').innerHTML = layout.parts.map((p, i) => {
    const link = (q, n, cls, label) => q ? `<a class="${cls}" href="#part-${q.id}"><small>${label}</small>${n}. ${partName(q)}</a>` : '<span></span>';
    return `<div class="part" id="part-${p.id}"><header class="parthead"><p>${t('partOf', {i: i + 1, n: layout.parts.length})}</p><h1>${partName(p)}</h1></header>` +
      p.sections.map(id => {
        const attrs = (id in layout.quizzes ? ` data-quiz="${layout.quizzes[id]}"` : '') + (id in layout.levels ? ` class="lv-${layout.levels[id]}"` : '');
        return `<section id="${id}"${attrs}>${sectionHtml(id)}${id in layout.quizzes || ['exam', 'findbug', 'transfer'].includes(id) ? '' : readButton(id)}</section>`;
      }).join('') +
      `<nav class="partnav noprint" aria-label="${t('partsAria')}">${link(layout.parts[i - 1], i, 'prev', t('previous'))}${link(layout.parts[i + 1], i + 2, 'next', t('next'))}</nav></div>`;
  }).join('');
  layout.parts.forEach((p, i) => p.sections.forEach((id, j) => {
    const h = byId(id).querySelector('h2');
    h.innerHTML = `<span class="n">${i + 1}.${j + 1}</span><span class="name">${h.innerHTML}</span>`;
  }));
}

export function drawNav() {
  const here = current();
  byId('nav').innerHTML = `<a class="navhome" href="#home"${here.part ? '' : ' aria-current="page"'}>${t('home')}</a><ol class="navparts">` + layout.parts.map((p, i) => {
    const {done, n} = partProgress(p), open = p === here.part;
    return `<li${open ? ' class="open"' : ''}><a href="#part-${p.id}"><span class="num">${i + 1}</span><span class="txt">${partName(p)}</span>` +
      `<span class="count" aria-label="${t('readAria', {d: done, n})}">${done === n ? '✓' : `${done}/${n}`}</span></a>` +
      (open ? '<ol>' + p.sections.map(id => `<li><a href="#${id}"${id === here.section ? ' aria-current="true"' : ''}><span class="tick" aria-hidden="true">${isDone(id) ? '✓' : ''}</span>${title(id)}</a></li>`).join('') + '</ol>' : '') + '</li>';
  }).join('') + '</ol>';
}

const HERO_FIRST = 'Python';   // shown above whichever language is picked
let heroLang = 'Rust';
function drawHeroCode() {
  const task = examples.tasks['sum-evens'], name = content().snippets.find(s => s.id === 'sum-evens').task;
  byId('heroBase').innerHTML = codeBlock(HERO_FIRST, task[HERO_FIRST], {caption: `${name} · ${HERO_FIRST}`});
  byId('heroTabs').innerHTML = tabs(Object.keys(task).filter(l => l !== HERO_FIRST).map(l => [l, l]), heroLang);
  byId('heroCode').innerHTML = codeBlock(heroLang, task[heroLang]);
  markScrollable();
}
export function drawHome() {
  byId('home').innerHTML = sectionHtml('home');
  byId('heroTabs').setAttribute('aria-label', t('langAria'));
  drawHeroCode();
  onTab('heroTabs', l => { heroLang = l; drawHeroCode() });
  refreshHome();
}
/** The parts of the home page that depend on progress. */
export function refreshHome() {
  const last = byId(progress.last ?? '')?.closest('#parts section'), go = byId('continue');
  go.href = '#' + (last?.id ?? 'what');
  go.textContent = last ? t('continueWith', {s: title(last.id)}) : t('heroCtaStart');
  byId('partCards').innerHTML = layout.parts.map((p, i) => {
    const {done, n} = partProgress(p);
    return `<a class="partcard" href="#part-${p.id}"><span class="num">${i + 1}</span><strong>${partName(p)}</strong><span class="sum">${t('partsum_' + p.id)}</span>` +
      `<span class="foot"><span class="bar"><i data-w="${done / n * 100}"></i></span><span class="count">${done} / ${n}</span></span></a>`;
  }).join('');
  paintBars(byId('partCards'));
  drawSummary();
}

export function startMenu() {
  const button = byId('menuBtn'), nav = byId('nav');
  const open = yes => { nav.classList.toggle('open', yes); button.setAttribute('aria-expanded', String(yes)) };
  button.addEventListener('click', () => open(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false) });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); button.focus() }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#nav, #menuBtn')) open(false) });
}
/** Scrolling to a new section only moves the marker; rebuilding the list would drop keyboard focus. */
export function moveMarker() {
  const here = current(), open = all('.navparts > li.open > a')[0]?.getAttribute('href');
  if (open !== (here.part ? '#part-' + here.part.id : undefined) || !here.part) return drawNav();
  for (const a of all('.navparts ol a')) {
    if (a.getAttribute('href') === '#' + here.section) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }
}
