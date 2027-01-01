/* Role modules: lessons, a quiz and an exam for each career level. Texts here are plain, so they are escaped. */
import {all, byId, esc, onTab, tabs} from './dom.js';
import {codeBlock} from './codeblock.js';
import {content, examples, t} from './i18n.js';
import {Exam, passMark, Quiz} from './quiz.js';
import {cleanScores, read, write} from './store.js';

const scores = cleanScores(read('roles-scores'));
const saveScores = () => write('roles-scores', scores);
let role = read('roles-role'), lessonLang = {};
const find = () => content().roles.find(r => r.id === role) ?? content().roles[0];
const question = q => [esc(q.q), q.a.map(esc), q.c, esc(q.e)];
const best = (kind, score) => { scores[kind][role] = Math.max(scores[kind][role] ?? 0, score); saveScores(); drawPicker() };
let roleQuiz, roleExam;
function newTests() {
  roleQuiz = new Quiz({onFinish: s => best('quiz', s)});
  roleExam = new Exam({best: () => scores.exam[role], onGrade: s => best('exam', s)});
}

function drawPicker() {
  const score = (kind, r) => `${t(kind === 'quiz' ? 'roleQuizBest' : 'roleExamBest')}: ${scores[kind][r.id] == null ? '–' : `${Math.min(scores[kind][r.id], r[kind].length)}/${r[kind].length}`}`;
  byId('roleTabs').innerHTML = content().roles.map(r => `<button type="button" class="role lv-${r.id}" data-v="${r.id}" aria-pressed="${r.id === role}"><strong>${esc(r.name)}</strong>` +
    `<span class="sum">${esc(r.summary)}</span><span class="count">${score('quiz', r)} · ${score('exam', r)}</span></button>`).join('');
}
function lessonCode(id) {
  const files = examples.roles[id], i = Math.min(lessonLang[id] ?? 0, files.length - 1);
  return (files.length > 1 ? `<div class="tabs small" id="lt-${id}" role="group" aria-label="${t('langAria')}">${tabs(files.map(([label], n) => [String(n), esc(label)]), String(i))}</div>` : '') + codeBlock(...files[i]);
}
function drawRole() {
  const r = find(), bullets = items => '<ul>' + items.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  byId('roleMain').className = 'lv-' + r.id;
  byId('roleMain').innerHTML =
    `<h3>${esc(r.name)}: ${t('roleOverview')}</h3><p>${esc(r.overview)}</p>` +
    `<div class="cols"><div class="box"><h4>${t('roleExpect')}</h4>${bullets(r.expect)}</div><div class="box"><h4>${t('roleTasks')}</h4>${bullets(r.tasks)}</div></div>` +
    `<h3>${t('roleLessons')}</h3>` + r.lessons.map((l, i) => `<article class="lesson"><span class="k">${t('roleLesson')} ${i + 1}</span><h4>${esc(l.title)}</h4><p>${esc(l.body)}</p>` +
      `<h5>${t('roleInLanguages')}</h5><dl class="notes">${l.langs.map(([n, d]) => `<div><dt>${esc(n)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl><div data-lesson="${l.code}">${lessonCode(l.code)}</div></article>`).join('') +
    `<h3>${t('roleLangContext')}</h3><div class="tw"><table><thead><tr><th>${t('roleLangCol')}</th><th>${t('roleWhyCol')}</th></tr></thead><tbody>${r.langContext.map(([n, d]) => `<tr><td>${esc(n)}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>` +
    `<div class="lvhead"><h3>${t('roleQuiz')}: ${esc(r.name)}</h3><span class="count" id="roleQuizScore"></span></div><p>${t('roleQuizIntro')}</p><div class="quiz" id="roleQuizQ"></div><button type="button" class="linkbtn" id="roleQuizRetry">${t('retakeQuiz')}</button>` +
    `<div class="lvhead"><h3>${t('roleExam')}: ${esc(r.name)}</h3><span class="count" id="roleExamBest"></span></div><p>${t('roleExamIntro', {n: r.exam.length, p: passMark(r.exam.length)})}</p><div class="quiz" id="roleExamQ"></div>` +
    `<div class="examfoot"><button type="button" class="btn" id="roleExamSubmit"></button><span class="count" id="roleExamMsg" role="status"></span></div><p class="note" id="roleExamResult" hidden></p>`;
  roleQuiz.draw(byId('roleQuizQ'), byId('roleQuizScore'), r.quiz.map(question));
  roleExam.draw({cards: byId('roleExamQ'), submit: byId('roleExamSubmit'), message: byId('roleExamMsg'), result: byId('roleExamResult'), best: byId('roleExamBest')}, r.exam.map(question));
  byId('roleQuizRetry').onclick = () => roleQuiz.reset();
  for (const box of all('[data-lesson]')) box.onclick = e => {
    const b = e.target.closest('.tabs button');
    if (!b) return;
    lessonLang[box.dataset.lesson] = Number(b.dataset.v);
    box.innerHTML = lessonCode(box.dataset.lesson);
    box.querySelector('[aria-pressed="true"]').focus();
  };
}
export function drawRoles() {
  role = find().id;
  if (!roleQuiz) newTests();
  byId('roleTabs').setAttribute('aria-label', t('roleAria'));
  byId('roleNote').textContent = t('roleCodeNote');
  byId('roleReset').textContent = t('roleReset');
  drawPicker();
  drawRole();
  onTab('roleTabs', v => { role = v; write('roles-role', v); newTests(); drawPicker(); drawRole() });
  byId('roleReset').onclick = () => { scores.quiz = {}; scores.exam = {}; saveScores(); newTests(); drawPicker(); drawRole() };
}
