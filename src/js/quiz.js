/* The one quiz engine, used by part quizzes, the final exam, the review list and the role modules.
   A question is [question, options, index of the right option, explanation]; all four may contain HTML from the content files.
   A fifth item names the program in src/examples/output that the question is about. */
import {codeBlock} from './codeblock.js';
import {all} from './dom.js';
import {examples, t} from './i18n.js';

export const PASS = 0.7;
export const passMark = n => Math.ceil(n * PASS);

export function shuffled(n) {
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
const cards = list => list.map((q, i) => `<div class="card" data-i="${i}"><div class="label">${t('question', {i: i + 1, n: list.length})}</div><p>${q[0]}</p>${q[4] ? codeBlock(...examples.output[q[4]]) : ''}` +
  `<div class="opts" role="group" aria-label="${t('answers')}">` +
  shuffled(q[1].length).map(j => `<button type="button" class="opt" data-j="${j}" aria-pressed="false">${q[1][j]}</button>`).join('') +
  '</div><p class="why" hidden></p></div>').join('');

/** Show the result on a card. With `focus`, focus moves to the explanation: the pressed button is now disabled and
    would drop it, and screen readers would never hear the result. */
function reveal(card, q, choice, focus, more = '') {
  for (const b of all('.opt', card)) {
    const j = Number(b.dataset.j);
    b.disabled = true;
    if (j === q[2]) { b.classList.add('ok'); b.insertAdjacentText('afterbegin', '✓ ') }
    else if (j === choice) { b.classList.add('bad'); b.insertAdjacentText('afterbegin', '✗ ') }
  }
  const why = card.querySelector('.why');
  why.hidden = false;
  why.innerHTML = `<strong>${t(choice === q[2] ? 'correct' : 'wrong')}</strong> ${q[3]}${more}`;
  if (focus) { why.tabIndex = -1; why.focus({preventScroll: true}) }
}
function clicked(e) {
  const b = e.target.closest('.opt');
  if (!b || b.disabled) return null;
  const card = b.closest('.card');
  return {b, card, i: Number(card.dataset.i), j: Number(b.dataset.j)};
}

/** Answers are marked at once. Answers given so far survive a redraw, so switching language keeps them. */
export class Quiz {
  answers = {};
  /** `more(i)` adds HTML to the explanation of an answered question. */
  constructor({onAnswer = () => {}, onFinish = () => {}, more = () => ''} = {}) { Object.assign(this, {onAnswer, onFinish, more}) }
  get done() { return Object.keys(this.answers).length }
  get right() { return Object.entries(this.answers).filter(([i, j]) => this.list[i][2] === j).length }
  draw(box, score, list) {
    Object.assign(this, {box, score, list});
    box.innerHTML = cards(list);
    for (const [i, j] of Object.entries(this.answers)) reveal(box.querySelector(`.card[data-i="${i}"]`), list[i], j, false, this.more(i));
    box.onclick = e => {
      const c = clicked(e);
      if (!c) return;
      this.answers[c.i] = c.j;
      this.#count();
      this.onAnswer(c.i, c.j === list[c.i][2]);
      reveal(c.card, list[c.i], c.j, true, this.more(c.i));
      if (this.done === list.length) this.onFinish(this.right);
    };
    this.#count();
  }
  #count() {
    if (!this.score) return;
    const n = this.list.length;
    this.score.textContent = this.done < n ? t('answered', {d: this.done, n}) : t('score', {s: this.right, n});
  }
  reset() { this.answers = {}; this.draw(this.box, this.score, this.list) }
}

/** Answer everything, then submit. `el` holds the elements: cards, submit, message, result, best. */
export class Exam {
  picks = {};
  graded = false;
  constructor({best, onGrade}) { Object.assign(this, {best, onGrade}) }
  draw(el, list) {
    Object.assign(this, {el, list});
    el.cards.innerHTML = cards(list);
    el.result.hidden = true;
    el.submit.textContent = t('submit');
    for (const [i, j] of Object.entries(this.picks)) el.cards.querySelector(`.card[data-i="${i}"] .opt[data-j="${j}"]`)?.setAttribute('aria-pressed', 'true');
    el.cards.onclick = e => {
      const c = clicked(e);
      if (!c) return;
      for (const b of all('.opt', c.card)) b.setAttribute('aria-pressed', String(b === c.b));
      this.picks[c.i] = c.j;
      this.#count();
    };
    el.submit.onclick = () => this.graded ? this.#retake() : this.#submit();
    this.#count();
    if (this.graded) this.#show(false);
  }
  #count() {
    const n = this.list.length, best = this.best();
    this.el.message.textContent = this.graded ? '' : t('answered', {d: Object.keys(this.picks).length, n});
    this.el.best.textContent = best == null ? t('notAttempted') : t('best', {s: Math.min(best, n), n});
  }
  #submit() {
    const d = Object.keys(this.picks).length, n = this.list.length;
    if (d < n) {
      this.el.message.textContent = t('answerAll', {n, d});
      const open = all('.card', this.el.cards).find(c => !(c.dataset.i in this.picks));
      open.scrollIntoView({block: 'center'});
      open.querySelector('.opt').focus({preventScroll: true});
      return;
    }
    this.graded = true;
    this.onGrade(this.list.filter((q, i) => this.picks[i] === q[2]).length, this.list.map((q, i) => this.picks[i] === q[2]));
    this.#show(true);
  }
  #show(focus) {
    const {cards: box, result, submit} = this.el, n = this.list.length;
    for (const card of all('.card', box)) { const i = card.dataset.i; reveal(card, this.list[i], this.picks[i]) }
    const s = this.list.filter((q, i) => this.picks[i] === q[2]).length, passed = s >= passMark(n);
    result.hidden = false;
    result.innerHTML = `<strong>${t('examResult', {s, n, p: Math.round(s / n * 100), v: t(passed ? 'passed' : 'notPassed')})}</strong> ${t(passed ? 'passedMsg' : 'failedMsg')}`;
    submit.textContent = t('retakeExam');
    this.#count();
    if (focus) { result.tabIndex = -1; result.focus({preventScroll: true}); result.scrollIntoView({block: 'nearest'}) }
  }
  #retake() {
    this.reset();
    this.el.cards.scrollIntoView();
  }
  reset() { this.picks = {}; this.graded = false; this.draw(this.el, this.list) }
}
