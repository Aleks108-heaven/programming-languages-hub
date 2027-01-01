/* Part quizzes, the final exam, the review list, checklists and read marks: everything that is saved as progress. */
import {all, byId, paintBars} from './dom.js';
import {content, day, examples, layout, t} from './i18n.js';
import {Exam, passMark, Quiz} from './quiz.js';
import {after, isDue, isoDay, today} from './schedule.js';
import {progress, save} from './store.js';

const progressListeners = [];
export const onProgress = f => progressListeners.push(f);
export const changed = () => { save(); for (const f of progressListeners) f() };

/* ---- missed questions ---- */
const lookup = key => { const [quiz, i] = key.split('-'); return (quiz === 'ex' ? content().exam : content().quizzes[quiz])?.[i] };
const missed = () => Object.keys(progress.missed).filter(lookup);
const isReady = key => isDue(progress.missed[key], today());
const due = () => missed().filter(isReady), waiting = () => missed().filter(k => !isReady(k));
const nextDate = () => day(isoDay(Math.min(...waiting().map(k => progress.missed[k][1]))));
function note(key, right) {
  const entry = after(progress.missed[key], right, today());
  if (entry) progress.missed[key] = entry; else delete progress.missed[key];
}
/** Under an answer: when the question comes back. */
const comesBack = (key, otherwise = '') => {
  const entry = progress.missed[key], text = entry ? t('comesBack', {date: day(isoDay(entry[1]))}) : otherwise;
  return text && `<span class="again">${text}</span>`;
};

let reviewKeys = [];
const review = new Quiz({onAnswer(i, right) {
  note(reviewKeys[i], right);
  reviewStatus();
  changed();
}, more: i => comesBack(reviewKeys[i], t('learned'))});
function reviewStatus() {
  const later = waiting().length;
  byId('reviewCount').textContent = t('toReview', {n: due().length});
  byId('reviewEmpty').hidden = missed().length > 0 || reviewKeys.length > 0;
  byId('reviewNext').hidden = byId('reviewEarly').hidden = later === 0;
  if (later) byId('reviewNext').textContent = t('reviewNext', {n: later, date: nextDate()});
}
/** `keys` are the questions to show; without them the list stays as it is, so a language switch keeps the answers. */
export function drawReview(keys) {
  if (keys) { reviewKeys = keys; review.answers = {} }
  review.draw(byId('reviewQ'), null, reviewKeys.map(lookup));
  reviewStatus();
}

/* ---- part quizzes and the exam ---- */
const quizzes = Object.fromEntries(Object.values(layout.quizzes).map(key => [key, new Quiz({
  onAnswer(i, right) { note(key + '-' + i, right); drawReview(due()); changed() },
  more: i => comesBack(key + '-' + i),
  onFinish(right) { progress.qbest[key] = Math.max(progress.qbest[key] ?? 0, right); changed() },
})]));
const exam = new Exam({
  best: () => progress.examBest,
  onGrade(score, marks) {
    marks.forEach((right, i) => note('ex-' + i, right));
    progress.examBest = Math.max(progress.examBest ?? 0, score);
    drawReview(due());
    changed();
  },
});

/* ---- checklists and read marks ---- */
const checkbox = (id, text, before = '') =>
  `<li><label for="${id}">${before}<input type="checkbox" id="${id}"${progress[id] ? ' checked' : ''}><span>${text}</span></label></li>`;
const LEVELS = ['intern', 'junior', 'mid'];
export const levelName = lv => t('lv' + lv[0].toUpperCase() + lv.slice(1));
const ticked = lv => content().checklists[lv].filter((_, i) => progress[lv + '-' + i]).length;
export const isDone = id => id in layout.quizzes ? progress.qbest[layout.quizzes[id]] != null
  : id === 'exam' ? progress.examBest != null : id === 'findbug' ? examples.findbug.every(x => progress.solved[x.id]) : Boolean(progress.read[id]);
/** A tool, not something to read: it doesn't count. */
const counted = part => part.sections.filter(id => id !== 'transfer');
export const partProgress = part => ({done: counted(part).filter(isDone).length, n: counted(part).length});

function counts() {
  for (const e of all('[data-c]')) { const lv = e.dataset.c; e.textContent = t('ready', {d: ticked(lv), n: content().checklists[lv].length}) }
}
export function drawSummary() {
  const c = content(), keys = Object.keys(c.quizzes), done = keys.filter(k => progress.qbest[k] != null);
  const share = k => Math.min(progress.qbest[k], c.quizzes[k].length) / c.quizzes[k].length;
  const average = done.length ? Math.round(done.reduce((sum, k) => sum + share(k), 0) / done.length * 100) : 0;
  const n = c.exam.length, best = progress.examBest, left = due().length, later = waiting().length;
  const tile = (name, value, text) => `<div class="stat"><span class="label">${name}</span><span class="v">${value}</span><span class="w">${text}</span></div>`;
  byId('summary').innerHTML =
    tile(t('tileQuizzes'), `${done.length} / ${keys.length}`, done.length ? t('tileAvg', {p: average}) : t('tileNone')) +
    tile(t('tileExam'), best == null ? '–' : `${Math.min(best, n)} / ${n}`, best == null ? t('notAttempted') : best >= passMark(n) ? t('tilePassed') : t('tilePassMark', {p: passMark(n)})) +
    tile(t('tileReview'), left, left ? `<a href="#review">${t('tileReviewLink')}</a>` : later ? t('tileWaiting', {n: later, date: nextDate()}) : t('tileNothing'));
  byId('progress').innerHTML = LEVELS.map(lv => {
    const d = ticked(lv), total = c.checklists[lv].length;
    return `<a class="level lv-${lv}" href="#${lv}"><span class="pill">${levelName(lv)}</span><span class="count">${d} / ${total}</span><span class="bar"><i data-w="${d / total * 100}"></i></span></a>`;
  }).join('');
  paintBars(byId('progress'));
}

export function drawStudy() {
  const c = content();
  for (const [id, key] of Object.entries(layout.quizzes)) {
    const box = byId(id);
    quizzes[key].draw(box.querySelector('.quiz'), box.querySelector('.score'), c.quizzes[key]);
    box.querySelector('.retry').onclick = () => quizzes[key].reset();
  }
  byId('examIntro').textContent = t('examIntro', {n: c.exam.length, p: passMark(c.exam.length)});
  exam.draw({cards: byId('examQ'), submit: byId('examSubmit'), message: byId('examMsg'), result: byId('examResult'), best: byId('examBest')}, c.exam);
  drawReview(reviewKeys.length ? undefined : due());
  byId('reviewRefresh').onclick = () => drawReview(due());
  byId('reviewEarly').onclick = () => { drawReview(waiting()); byId('reviewQ').querySelector('button.opt').focus() };

  for (const ul of all('.checks[data-lv]')) ul.innerHTML = c.checklists[ul.dataset.lv].map((x, i) => checkbox(ul.dataset.lv + '-' + i, x)).join('');
  byId('seq').innerHTML = c.sequence.map((x, i) => checkbox('seq-' + i, x, `<span class="k">${String(i + 1).padStart(2, '0')}</span>`)).join('');
  counts();

  byId('quiz').innerHTML = c.selfCheck.map(([q, hint], i) => `<div class="card"><div class="label">${t('check', {i: i + 1, n: c.selfCheck.length})}</div><p>${q}</p>` +
    `<button type="button" class="hint" aria-expanded="false">${t('showHint')}</button><p class="why" hidden>${hint}</p></div>`).join('');
  byId('quiz').onclick = e => {
    const b = e.target.closest('.hint');
    if (!b) return;
    const hint = b.nextElementSibling;
    hint.hidden = !hint.hidden;
    b.textContent = t(hint.hidden ? 'showHint' : 'hideHint');
    b.setAttribute('aria-expanded', String(!hint.hidden));
  };
}

export const readButton = id => `<button type="button" class="readbtn noprint" data-read="${id}" aria-pressed="${isDone(id)}">${t(isDone(id) ? 'markedRead' : 'markRead')}</button>`;
export function startStudy() {
  let drawnOn = today();
  document.addEventListener('visibilitychange', () => {   // a tab left open overnight has new questions in the morning
    if (document.hidden || today() === drawnOn) return;
    drawnOn = today();
    drawReview(due());
    for (const f of progressListeners) f();
  });
  const parts = byId('parts');
  parts.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    if (e.target.checked) progress[e.target.id] = true; else delete progress[e.target.id];
    counts();
    changed();
  });
  parts.addEventListener('click', e => {
    const b = e.target.closest('[data-read]');
    if (!b) return;
    const id = b.dataset.read;
    if (progress.read[id]) delete progress.read[id]; else progress.read[id] = 1;
    b.setAttribute('aria-pressed', String(isDone(id)));
    b.textContent = t(isDone(id) ? 'markedRead' : 'markRead');
    changed();
  });
}
export function resetStudy() {
  for (const q of Object.values(quizzes)) q.answers = {};
  exam.picks = {};
  exam.graded = false;
  reviewKeys = [];
}
