/* Interactive code: everyday tasks, SQL, risky and safer pairs, vulnerabilities, and the language comparison. */
import {byId, esc, markScrollable, onTab, tabs} from './dom.js';
import {codeBlock, pairBlock} from './codeblock.js';
import {content, examples, shared, t} from './i18n.js';
import {progress, save} from './store.js';

const state = {task: 'sum-evens', sql: 'filter-sort', pitfall: 0, pair: 'mutable-default', vuln: 'sql-injection', compare: ['Python', 'Go', 'Rust']};
const named = names => names.map(n => [n, n]);
export const option = (value, label, chosen) => `<option value="${esc(value)}"${value === chosen ? ' selected' : ''}>${label}</option>`;

function drawTasks() {
  const code = examples.tasks[state.task], names = Object.keys(code), info = content().snippets.find(s => s.id === state.task);
  const first = names.includes(progress.codeLang) ? progress.codeLang : names[0];
  const second = names.includes(progress.codeLang2) && progress.codeLang2 !== first ? progress.codeLang2 : '';
  byId('taskTabs').innerHTML = tabs(content().snippets.map(s => [s.id, s.task]), state.task);
  byId('langTabs').innerHTML = tabs(named(names), first);
  byId('langTwo').innerHTML = option('', t('nothing'), second) + names.filter(n => n !== first).map(n => option(n, n, second)).join('');
  byId('snippets').className = second ? 'pair' : '';
  byId('snippets').innerHTML = [first, second].filter(Boolean).map(n => codeBlock(n, code[n])).join('');
  byId('snipNote').textContent = info.note;
  markScrollable();
}
function drawSql() {
  const info = content().sqlExamples.find(x => x.id === state.sql);
  byId('sqlTabs').innerHTML = tabs(content().sqlExamples.map(x => [x.id, x.task]), state.sql);
  byId('sqlCode').innerHTML = codeBlock(state.sql === 'safe-query' ? 'Python' : 'SQL', examples.sql[state.sql]);
  byId('sqlNote').textContent = info.note;
  markScrollable();
}
function drawPitfalls() {
  const c = content(), p = c.pitfalls[state.pitfall], pair = c.pitfallCode.find(x => x.id === state.pair);
  const column = (title, items) => items.length ? `<div><h4>${title}</h4><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
  byId('pitTabs').innerHTML = tabs(c.pitfalls.map((x, i) => [String(i), x[0]]), String(state.pitfall));
  byId('pitPanel').innerHTML = column(t('secGroup'), p[1]) + column(t('relGroup'), p[2]) + column(t('toolsGroup'), p[3].map(esc));
  byId('pcTabs').innerHTML = tabs(c.pitfallCode.map(x => [x.id, x.lang]), state.pair);
  byId('pcBox').innerHTML = pairBlock(pair.lang === 'SQL' ? 'Python' : pair.lang, examples.pitfalls[state.pair]);
  byId('pcNote').innerHTML = `<strong>${pair.task}.</strong> ${pair.note}`;
  markScrollable();
}
function drawVulns() {
  const c = content(), v = c.vulns.find(x => x.id === state.vuln), code = examples.vulns[state.vuln], names = Object.keys(code);
  const wanted = progress.codeLang === 'TypeScript' ? 'JavaScript' : progress.codeLang, lang = names.includes(wanted) ? wanted : names[0];
  byId('vulnTabs').innerHTML = tabs(c.vulns.map(x => [x.id, x.name]), state.vuln);
  byId('vulnLangs').innerHTML = tabs(named(names), lang);
  byId('vulnText').innerHTML = `<h3>${v.name}</h3><p class="tags"><a href="https://cwe.mitre.org/data/definitions/${v.cwe.slice(4)}.html" target="_blank" rel="noopener noreferrer">${v.cwe}</a><a href="#vulns">${v.owasp}</a></p><p>${v.what}</p>`;
  byId('vulnCode').innerHTML = pairBlock(state.vuln === 'dependencies' ? 'Bash' : lang, code[lang])   /* these are commands, not programs */;
  byId('vulnFix').innerHTML = [['vulnWhy', v.fix], ['vulnTest', v.test]].map(([h, x]) => `<div><h4>${t(h)}</h4><p>${x}</p></div>`).join('');
  markScrollable();
}

/** Used by links from other sections. */
export function openVuln(id) { state.vuln = id; drawVulns() }

export const factText = (x, f) => Array.isArray(x[f]) ? x[f].map(k => t(`${f}_${k}`)).join(', ') : esc(x[f]);
const FACTS = ['year', 'typing', 'exec', 'mem', 'err', 'conc', 'version', 'support', 'pkg', 'test', 'lint'];
function drawCompare() {
  const list = shared.languages.list, chosen = state.compare.map(n => list.find(x => x.name === n));
  byId('cmpPick').innerHTML = state.compare.map((n, i) => `<label>${t('cmpLanguage', {i: i + 1})}<select data-i="${i}">${list.map(x => option(x.name, x.name, n)).join('')}</select></label>`).join('');
  byId('cmp').innerHTML = `<thead><tr><td></td>${chosen.map(x => `<th scope="col">${esc(x.name)}</th>`).join('')}</tr></thead><tbody>` +
    FACTS.map(f => `<tr><th scope="row">${t('fact_' + f)}</th>${chosen.map(x => `<td>${factText(x, f)}</td>`).join('')}</tr>`).join('') +
    `<tr><th scope="row">${t('fact_docs')}</th>${chosen.map(x => `<td><a href="${esc(x.docs)}" target="_blank" rel="noopener noreferrer">${esc(new URL(x.docs).hostname)}</a></td>`).join('')}</tr></tbody>`;
  markScrollable();
}

export function drawExplore() {
  for (const id of ['taskTabs', 'sqlTabs', 'pcTabs', 'vulnTabs']) byId(id).setAttribute('aria-label', t(id === 'pcTabs' || id === 'vulnTabs' ? 'pairAria' : id === 'sqlTabs' ? 'sqlAria' : 'taskAria'));
  for (const id of ['langTabs', 'pitTabs', 'vulnLangs']) byId(id).setAttribute('aria-label', t('langAria'));
  const setLang = l => { progress.codeLang = l; save(); drawTasks(); drawVulns() };
  onTab('taskTabs', v => { state.task = v; drawTasks() });
  onTab('langTabs', setLang);
  byId('langTwo').onchange = e => { progress.codeLang2 = e.target.value; save(); drawTasks(); byId('langTwo').focus() };
  onTab('sqlTabs', v => { state.sql = v; drawSql() });
  onTab('pitTabs', v => { state.pitfall = Number(v); drawPitfalls() });
  onTab('pcTabs', v => { state.pair = v; drawPitfalls() });
  onTab('vulnTabs', v => { state.vuln = v; drawVulns() });
  onTab('vulnLangs', setLang);
  byId('cmpPick').onchange = e => {
    const i = e.target.dataset.i;
    state.compare[i] = e.target.value;
    drawCompare();
    byId('cmpPick').querySelector(`[data-i="${i}"]`).focus();
  };
  drawTasks(); drawSql(); drawPitfalls(); drawVulns(); drawCompare();
}
