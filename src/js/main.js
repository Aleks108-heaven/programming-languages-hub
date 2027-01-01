/* Start-up: language, theme, one render per language, and the page-wide event handlers. */
import {all, byId, esc, markScrollable} from './dom.js';
import {copyFrom} from './codeblock.js';
import {drawExplore, openVuln} from './explore.js';
import {drawFindBug, resetFindBug} from './findbug.js';
import {content, language, languages, setLanguage, t, translateShell} from './i18n.js';
import {drawHome, drawNav, drawParts, moveMarker, refreshHome, startMenu} from './nav.js';
import {forgetIndex, startPalette} from './palette.js';
import {drawReference} from './reference.js';
import {drawRoles} from './roles.js';
import {current, followScroll, onRoute, show, startRouter} from './router.js';
import {clearProgress} from './store.js';
import {drawSwitch} from './switch.js';
import {drawTransfer} from './transfer.js';
import {drawStudy, onProgress, resetStudy, startStudy} from './study.js';

const root = document.documentElement;

function render() {
  const inputs = all('#parts input:not([type=checkbox], [type=file]), #parts .calc select').map(e => [e.id, e.value]);   // typed values survive a language switch
  translateShell();
  drawParts();
  for (const [id, value] of inputs) if (byId(id)) byId(id).value = value;
  drawReference();
  drawExplore();
  drawFindBug();
  drawSwitch();
  drawStudy();
  drawRoles();
  drawTransfer(() => { render(); show('transfer') });
  drawHome();
  drawNav();
  forgetIndex();
  const reset = byId('reset'), label = reset.textContent;
  reset.onblur = () => { reset.textContent = label };
  reset.onclick = () => {   // the second press confirms: confirm() is blocked in sandboxed frames
    if (reset.textContent === label) { reset.textContent = t('resetAsk'); return }
    clearProgress();
    resetStudy();
    resetFindBug();
    render();
    show('home');
  };
  byId('bugCopy').onclick = e => {
    const done = ok => { e.target.textContent = t(ok ? 'copied' : 'copyFailed') };
    try { navigator.clipboard.writeText(content().bugTemplate).then(() => done(true), () => done(false)) } catch { done(false) }
  };
}

/* ---- theme ---- */
const THEMES = ['auto', 'light', 'dark'], hostTheme = root.getAttribute('data-theme');
let theme = 'auto';
try { theme = THEMES.find(x => x === localStorage.getItem('plhub-theme')) ?? 'auto' } catch { /* storage is blocked */ }
function applyTheme() {
  const value = theme === 'auto' ? hostTheme : theme;
  if (value) root.setAttribute('data-theme', value); else root.removeAttribute('data-theme');
  const label = t('theme', {t: t('theme' + theme[0].toUpperCase() + theme.slice(1))});
  byId('themeBtn').setAttribute('aria-label', label);
  byId('themeBtn').title = label;
  byId('themeBtn').dataset.mode = theme;
}
byId('themeBtn').addEventListener('click', () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  try { localStorage.setItem('plhub-theme', theme) } catch { /* lasts until the tab closes */ }
  applyTheme();
});
addEventListener('beforeprint', () => root.setAttribute('data-theme', 'light'));
addEventListener('afterprint', applyTheme);

/* ---- language ---- */
byId('langSel').innerHTML = languages.map(([code, name]) => `<option value="${code}" lang="${code}">${esc(name)}</option>`).join('');
byId('langSel').value = language();
byId('langSel').addEventListener('change', e => {
  const at = scrollY, section = current().section, top = byId(section).getBoundingClientRect().top;
  setLanguage(e.target.value);
  render();
  show(section, {scroll: false});
  applyTheme();
  scrollTo({top: at + byId(section).getBoundingClientRect().top - top, behavior: 'instant'});   // stay at the same section: text length differs
});

/* ---- scrolling ---- */
addEventListener('scroll', () => {
  const room = root.scrollHeight - innerHeight;
  byId('toTop').classList.toggle('show', scrollY > 700);
  byId('readbar').style.width = (room > 0 ? Math.min(scrollY / room, 1) * 100 : 0) + '%';
}, {passive: true});
byId('toTop').addEventListener('click', () => scrollTo(0, 0));
addEventListener('resize', markScrollable);
document.fonts?.ready.then(markScrollable);   // the real fonts are wider than the fallback
document.addEventListener('click', e => { const b = e.target.closest?.('.copy'); if (b) copyFrom(b) });
document.addEventListener('click', e => { const a = e.target.closest?.('[data-vuln]'); if (a) openVuln(a.dataset.vuln) });

render();
applyTheme();
startStudy();
startMenu();
startPalette();
onProgress(() => { drawNav(); refreshHome() });
onRoute(here => { moveMarker(); if (!here.part) refreshHome() });
startRouter();
followScroll();
