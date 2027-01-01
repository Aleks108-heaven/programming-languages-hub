/* "Find the vulnerable line": press the line, then choose the change that fixes it. */
import {byId, esc, onTab, tabs} from './dom.js';
import {highlight} from './highlight.js';
import {content, examples, t} from './i18n.js';
import {progress} from './store.js';
import {shuffled} from './quiz.js';
import {changed} from './study.js';

const tasks = examples.findbug;
let at = 0, tries = {};
/** One task in progress: lines already tried, whether the line is known, fixes already tried, the last feedback, and the order of the fixes. */
const fresh = task => ({missed: [], found: false, shown: false, tried: [], solved: false, say: '', order: shuffled(task.fixes.length)});
const now = () => tries[tasks[at].id] ??= fresh(tasks[at]);

const lineButton = (task, s, line, i) => {
  const isBug = i === task.bug, tried = s.missed.includes(i), mark = s.found && isBug ? 'ok' : tried ? 'bad' : '';
  const inside = `<span class="ln">${i + 1}</span><code>${highlight(line, task.lang)}</code>${mark ? `<b class="sign">${mark === 'ok' ? '✓' : '✗'}</b>` : ''}`;
  return /\w/.test(line) && !s.found && !tried ? `<li><button type="button" data-line="${i}">${inside}</button></li>` : `<li class="${mark}">${inside}</li>`;
};
const fixButton = (task, s, i) => {
  const mark = s.solved && i === 0 ? 'ok' : s.tried.includes(i) ? 'bad' : '';
  return `<button type="button" class="opt ${mark}" data-fix="${i}"${mark || s.solved ? ' disabled' : ''}>${mark ? (mark === 'ok' ? '✓ ' : '✗ ') : ''}<code>${highlight(task.fixes[i], task.lang)}</code></button>`;
};

/** The feedback stands where the reader is looking: under the code, then under the fixes. */
const feedback = (task, s, text) => `<p class="bugsay" id="bugSay" tabindex="-1">${s.solved ? `<strong>${t('correct')}</strong> ${text.fix}` : t(s.say, {n: task.bug + 1})}</p>`;

function drawBug(answered = false) {
  const task = tasks[at], s = now(), text = content().findbug.find(x => x.id === task.id), fixing = s.tried.length > 0 || s.solved;
  byId('bugTabs').innerHTML = tabs(tasks.map((x, i) => [String(i), `${progress.solved[x.id] ? '✓ ' : ''}${i + 1} · ${esc(x.lang)}`]), String(at));
  byId('bugCount').textContent = t('bugSolved', {d: tasks.filter(x => progress.solved[x.id]).length, n: tasks.length});
  byId('bugBox').innerHTML = `<p>${text.task}</p>` +
    `<figure class="codebox"><figcaption>${s.found ? esc(task.lang) : t('bugPick')}</figcaption><ol class="lines">${task.lines.map((line, i) => lineButton(task, s, line, i)).join('')}</ol></figure>` +
    (s.say && !fixing ? feedback(task, s, text) : '') +
    (!s.found && s.missed.length ? `<button type="button" class="linkbtn" data-do="show">${t('bugShow')}</button>` : '') +
    (s.found ? `<div class="card"><p><strong>${text.name}.</strong> ${text.why}</p><p class="label">${t('bugFixQ')}</p><div class="opts" role="group" aria-label="${t('bugFixQ')}">${s.order.map(i => fixButton(task, s, i)).join('')}</div>` +
      (fixing ? feedback(task, s, text) : '') + '</div>' : '') +
    (s.solved ? `<div class="examfoot"><button type="button" class="btn" data-do="next">${t('bugNext')}</button><button type="button" class="linkbtn" data-do="again">${t('bugAgain')}</button>` +
      `<a href="https://cwe.mitre.org/data/definitions/${task.cwe.slice(4)}.html" target="_blank" rel="noopener noreferrer">${task.cwe}</a>${task.vuln ? `<a href="#vulnlab" data-vuln="${task.vuln}">${t('bugMore')}</a>` : ''}</div>` : '');
  if (!answered) return;
  byId('bugSay').focus({preventScroll: true});   // the pressed button is gone after the redraw
  byId('bugSay').scrollIntoView({block: 'nearest'});
}
function press(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const task = tasks[at], s = now(), {line, fix, do: action} = b.dataset;
  if (action === 'again') { tries[task.id] = fresh(task); drawBug(); byId('bugBox').querySelector('button').focus(); return }
  if (action === 'next') {
    const later = tasks.map((_, i) => (at + 1 + i) % tasks.length);
    at = later.find(i => !progress.solved[tasks[i].id]) ?? later[0];
    drawBug();
    byId('bugTabs').querySelector('[aria-pressed="true"]').focus();
    return;
  }
  if (action === 'show') { s.found = true; s.say = 'bugShown' }
  else if (line === String(task.bug)) { s.found = true; s.say = 'bugFound' }
  else if (line) { s.missed.push(Number(line)); s.say = 'bugMiss' }
  else if (fix === '0') { s.solved = true; progress.solved[task.id] = 1; changed() }
  else { s.tried.push(Number(fix)); s.say = 'bugFixMiss' }
  drawBug(true);
}
export function drawFindBug() {
  byId('bugTabs').setAttribute('aria-label', t('taskAria'));
  onTab('bugTabs', v => { at = Number(v); drawBug() });
  byId('bugBox').onclick = press;
  drawBug();
}
export const resetFindBug = () => { at = 0; tries = {} };
