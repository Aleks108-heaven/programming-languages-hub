/* Tables and lists that only display content, and the two small calculators. */
import {all, byId, esc, onTab, paintBars, rows, tabs} from './dom.js';
import {content, shared, t} from './i18n.js';
import {levelName} from './study.js';

const TABLES = {'t-tools': 'tools', 't-concepts': 'concepts', 't-types': 'types', 't-mem': 'memory', 't-conc': 'concurrency', 't-sql': 'sqlSkills', 't-dialects': 'dialects',
  't-bigo': 'bigO', 't-gitcmds': 'gitCmds', 't-http': 'httpCodes', 't-regex': 'regexPatterns', 't-tech': 'techniques', 't-sev': 'severity', 't-bug': 'bugFields', 't-owasp': 'owasp'};
const list = items => '<ul>' + items.map(x => `<li>${x}</li>`).join('') + '</ul>';
const link = ([name, text, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span>${name}</span> <small>${text}</small></a></li>`;
const level = lv => t('lvl' + lv[0].toUpperCase() + lv.slice(1));

export function drawReference() {
  const c = content();
  for (const [id, key] of Object.entries(TABLES)) rows(id, c[key]);
  rows('t-goals', c.goals.map(g => [g[0], g[1].join(' / '), g[2]]));
  rows('t-term', c.terminal.map(r => [r[0], ...r.slice(1).map(x => x === '—' ? x : `<code>${esc(x)}</code>`)]));
  rows('t-proj', c.projects.map(r => [`<span class="pill lv-${r[0]}">${levelName(r[0])}</span>`, r[1], r[2]]));
  rows('t-cwe', c.cwe.map((row, i) => { const x = shared.security.cwe[i]; return [String(i + 1), `<a href="https://cwe.mitre.org/data/definitions/${x.id}.html" target="_blank" rel="noopener noreferrer">CWE-${x.id}</a>`, ...row, String(x.kev)] }));
  byId('mistakes').innerHTML = c.mistakes.map(x => `<li>${x}</li>`).join('');
  byId('profiles').innerHTML = c.profiles.map(p => `<details class="pr"><summary>${p[0]}</summary><p>${p[1]}</p></details>`).join('');
  byId('phases').innerHTML = c.path.map((p, i) => `<article class="phase lv-${p.lv}"><div class="phase-head"><span class="k">${t('phase', {i: i + 1})}</span><h3>${p.phase}</h3>` +
    `<span class="pill">${level(p.lv)}</span><span class="time">${p.time}</span></div><p>${p.goal}</p><div class="cols">` +
    [['learn', p.learn], ['build', p.practice], ['doneWhen', p.done]].map(([h, x]) => `<div><div class="label">${t(h)}</div>${list(x)}</div>`).join('') + '</div></article>').join('');
  byId('refs').innerHTML = c.docs.map(link).join('');
  byId('practice').innerHTML = c.practice.map(link).join('');
  byId('bugTpl').textContent = c.bugTemplate;
  byId('bugCopy').textContent = t('copyTpl');

  byId('usage').innerHTML = shared.landscape.usage.map(([name, p]) => `<div class="srow"><span>${name}</span><div class="track" aria-hidden="true"><i data-w="${p / 0.7}"></i></div><span class="amt">${p.toFixed(1)}%</span></div>`).join('');
  paintBars(byId('landscape'));

  byId('glossFilter').oninput = drawGlossary;
  drawGlossary();
  drawGoals();
  onTab('goalTabs', g => { goal = g; drawGoals() });
  for (const id of ['bvaMin', 'bvaMax']) byId(id).oninput = drawBoundaries;
  for (const id of ['sevI', 'sevL']) byId(id).oninput = drawSeverity;
  drawBoundaries();
  drawSeverity();
}

function drawGlossary() {
  const q = byId('glossFilter').value.trim().toLowerCase();
  const found = content().glossary.filter(([term, text]) => (term + ' ' + text).toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0], 'en'));
  byId('gloss').innerHTML = found.map(([term, text]) => `<div><dt>${term}</dt><dd>${text}</dd></div>`).join('');
  byId('glossMsg').textContent = found.length ? '' : t('searchNone');
}

let goal = '';
function drawGoals() {
  const c = content(), g = c.goals[Number(goal)];
  byId('goalTabs').innerHTML = tabs([['', t('all')], ...c.goals.map((x, i) => [String(i), x[0]])], goal);
  rows('t-langs', c.languages.filter(l => goal === '' || g[1].includes(l[0])));
  byId('goalWhy').innerHTML = goal === '' ? t('allLangs', {n: c.languages.length}) : `<strong>${g[0]}:</strong> ${g[2]}`;
}

/** Six boundary values for a range; when the range is tiny, equal values are merged and keep both labels. */
export function boundaries(lo, hi) {
  const out = new Map();
  for (const [v, label] of [[lo - 1, 'min − 1'], [lo, 'min'], [lo + 1, 'min + 1'], [hi - 1, 'max − 1'], [hi, 'max'], [hi + 1, 'max + 1']]) out.set(v, [...out.get(v) ?? [], label]);
  return [...out].map(([v, labels]) => [v, labels.join(' / '), v >= lo && v <= hi]);
}
function drawBoundaries() {
  const [a, b] = ['bvaMin', 'bvaMax'].map(id => byId(id).value.trim()), lo = Number(a), hi = Number(b);
  const fine = v => Number.isInteger(v) && Math.abs(v) <= 1e9;
  const ok = a !== '' && b !== '' && fine(lo) && fine(hi) && lo < hi;
  byId('bvaMsg').textContent = ok ? t('bvaParts', {min: lo, max: hi}) : t('bvaBad');
  rows('t-bva', ok ? boundaries(lo, hi).map(([v, label, inside]) => [String(v), label, t(inside ? 'bvaOk' : 'bvaNo')]) : []);
}
function drawSeverity() {
  const i = Number(byId('sevI').value), l = Number(byId('sevL').value), s = i * l, bands = content().severity;
  const k = bands.findIndex(r => s >= parseInt(r[1], 10));   // from the highest band down; the lower bound comes first
  byId('sevOut').textContent = t('sevOut', {i, l, s, band: bands[k][0]});
  all('#t-sev tr').forEach((tr, n) => { tr.classList.toggle('hit', n === k); if (n === k) tr.setAttribute('aria-current', 'true'); else tr.removeAttribute('aria-current') });
}
