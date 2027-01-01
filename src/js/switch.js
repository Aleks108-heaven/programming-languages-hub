/* "I know X, I'm learning Y": what stays, what changes, what to watch for, and the same task in both languages. */
import {byId, esc, markScrollable, onTab, tabs} from './dom.js';
import {codeBlock} from './codeblock.js';
import {factText, option} from './explore.js';
import {content, examples, shared, t} from './i18n.js';
import {progress, save} from './store.js';

const facts = ['typing', 'exec', 'mem', 'err', 'conc', 'pkg', 'test', 'lint'];
let chosenTask = 'sum-evens';

/** Does a note for the new language apply to someone who knows `known`?
    '' always; '=Java,Kotlin' these languages; 'mem:gc,rc' has one of the traits; '!typing:nullsafe' has none of them. */
export function applies(condition, known) {
  if (!condition) return true;
  if (condition[0] === '=') return condition.slice(1).split(',').includes(known.name);
  const not = condition[0] === '!', [field, traits] = condition.slice(not ? 1 : 0).split(':');
  return traits.split(',').some(x => known[field].includes(x)) !== not;
}
function languagesChosen() {
  const list = shared.languages.list, find = n => list.find(x => x.name === n);
  const from = find(progress.know) ?? find(progress.codeLang) ?? list[0];
  const to = find(progress.learn) ?? find('Go');
  return [from, to === from ? list.find(x => x !== from) : to];
}
function drawGuide() {
  const list = shared.languages.list, [from, to] = languagesChosen(), same = facts.filter(f => factText(from, f) === factText(to, f));
  const pick = (id, label, x, other) => `<label class="field">${t(label)}<select id="${id}">${list.filter(y => y !== other).map(y => option(y.name, esc(y.name), x.name)).join('')}</select></label>`;
  byId('swPick').innerHTML = pick('swFrom', 'swKnow', from, to) + `<button type="button" class="btn ghost" id="swSwap">${t('swSwap')}</button>` + pick('swTo', 'swLearn', to, from);
  const cells = f => `<tr><th scope="row">${t('fact_' + f)}</th><td>${factText(from, f)}</td><td>${factText(to, f)}</td></tr>`;
  byId('swFacts').innerHTML = `<h3>${t('swWatch', {lang: esc(to.name)})}</h3><ul class="watch">${content().switch[to.name].filter((_, i) => applies(shared.switch[to.name][i], from)).map(x => `<li>${x}</li>`).join('')}</ul>` +
    `<h3>${t('swDiffer')}</h3><div class="tw"><table><thead><tr><td></td><th scope="col">${esc(from.name)}</th><th scope="col">${esc(to.name)}</th></tr></thead><tbody>${facts.filter(f => !same.includes(f)).map(cells).join('')}</tbody></table></div>` +
    `<p>${same.length ? t('swSame', {list: same.map(f => `${t('fact_' + f).toLowerCase()} (${factText(to, f)})`).join('; ')}) : t('swNothingSame')}</p><h3>${t('swTask')}</h3>`;
  const code = examples.tasks[chosenTask], inTask = x => x.name === 'JavaScript' ? 'TypeScript' : x.name;   // the tasks have no separate JavaScript version
  byId('swTasks').innerHTML = tabs(content().snippets.map(s => [s.id, s.task]), chosenTask);
  byId('swCode').innerHTML = [...new Set([from, to].map(inTask))].map(n => codeBlock(n, code[n])).join('');
  byId('swLinks').innerHTML = `<h3>${t('swNext')}</h3><ul><li><a href="${esc(to.docs)}" target="_blank" rel="noopener noreferrer">${t('swDocs', {lang: esc(to.name)})}</a></li><li><a href="#output">${t('swOutput')}</a></li></ul>`;
  markScrollable();
}
export function drawSwitch() {
  const set = (know, learn, focus) => { Object.assign(progress, {know, learn}); save(); drawGuide(); byId(focus).focus() };
  byId('swPick').onchange = () => set(byId('swFrom').value, byId('swTo').value, document.activeElement.id === 'swTo' ? 'swTo' : 'swFrom');
  byId('swPick').onclick = e => { if (e.target.id === 'swSwap') set(byId('swTo').value, byId('swFrom').value, 'swSwap') };
  byId('swTasks').setAttribute('aria-label', t('taskAria'));
  onTab('swTasks', v => { chosenTask = v; drawGuide() });
  drawGuide();
}
