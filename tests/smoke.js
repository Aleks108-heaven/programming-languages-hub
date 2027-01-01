// Behaviour of the built page, run in jsdom. Usage: node tests/smoke.js [path-to-index.html]
// Needs jsdom (npm install --no-save jsdom). Exits 1 if any check fails.
const {JSDOM, VirtualConsole} = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'index.html'), 'utf8');
const layout = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/sections.json'), 'utf8'));
const SECTIONS = layout.parts.flatMap(p => p.sections), LANGS = ['en', 'uk', 'pl', 'es'];
let failed = 0;
const ok = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond || detail === '' ? '' : ': ' + detail}`); if (!cond) failed++ };
const same = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a));

function load({hash = '', stored = {}, claude} = {}) {
  const errors = [], vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(e.message));
  vc.on('error', e => errors.push(String(e)));
  const {window: w} = new JSDOM(html, {url: 'http://127.0.0.1:8000/' + hash, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {   // jsdom has no layout and no modal dialogs: stub what the page asks the browser for
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.scrollTo = () => {};
      if (claude) w.claude = claude;
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true };
      w.HTMLDialogElement.prototype.close = function () { this.open = false };
      for (const [k, v] of Object.entries({'app-lang': '"en"', ...stored})) w.localStorage.setItem(k, v);
    }});
  const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  return {w, d, $, $$, errors,
    lang(l) { $('#langSel').value = l; $('#langSel').dispatchEvent(new w.Event('change', {bubbles: true})) },
    type(s, v) { $(s).value = v; $(s).dispatchEvent(new w.Event('input', {bubbles: true})) },
    pick(s, v) { $(s).value = v; $(s).dispatchEvent(new w.Event('change', {bubbles: true})) },
    key(target, key, more = {}) { target.dispatchEvent(new w.KeyboardEvent('keydown', {key, bubbles: true, cancelable: true, ...more})) },
    tab: (box, text) => $$(`${box} button`).find(b => b.textContent === text).click(),
    saved: k => JSON.parse(w.localStorage.getItem(k)),
    shown: () => $$('#parts > .part').filter(p => !p.hasAttribute('hidden')).map(p => p.id.slice(5))};
}

console.log('== parts, links and search');
{
  const p = load(), {$, $$, d, w} = p;
  same('no script errors', p.errors, []);
  same('every section is on the page, in order', $$('#parts section').map(s => s.id), SECTIONS);
  same('the home page opens first and every part is closed', [p.shown(), $('#home').hidden], [[], false]);
  ok('closed parts can still be found with the browser search', $$('#parts > .part').every(x => x.getAttribute('hidden') === 'until-found'));
  same('one card per part', $$('#partCards a').length, layout.parts.length);
  p.tab('#heroTabs', 'Go');
  ok('the home example switches language', /package main/.test($('#heroCode').textContent) && /print\(total\)/.test($('#heroBase').textContent));
  $('#nav a[href="#part-security"]').click();
  same('a part opens from the contents', [p.shown(), $('#home').hidden, w.location.hash], [['security'], true, '#part-security']);
  same('the open part lists its sections', $$('#nav li.open ol a').map(a => a.getAttribute('href').slice(1)), layout.parts.find(x => x.id === 'security').sections);
  $('#part-security .next').click();
  same('next part', p.shown(), ['databases']);
  for (const id of SECTIONS) { const a = d.createElement('a'); a.href = '#' + id; $('#home').append(a); a.click(); if (p.shown().length !== 1 || $('#' + id).closest('[hidden]')) ok('link to #' + id, false) }
  ok('every section can be opened by its link', true);

  p.key(d.body, 'k', {ctrlKey: true, code: 'KeyK'});
  ok('Ctrl+K opens the search', $('#palette').open && d.activeElement === $('#q'));
  same('an empty search lists the parts', $$('#hits [role=option]').length, layout.parts.length);
  p.type('#q', 'deadlock');
  ok('a glossary term is found', $('#hits [role=option] strong').textContent === 'Deadlock', $('#hits').textContent.slice(0, 80));
  p.type('#q', 'sql injection');
  const first = $('#hits [aria-selected=true]').id;
  p.key($('#q'), 'ArrowDown');
  ok('arrow keys move the selection', $('#hits [aria-selected=true]').id !== first && $('#q').getAttribute('aria-activedescendant') === $('#hits [aria-selected=true]').id);
  p.type('#q', '<img src=x onerror=1>');
  ok('search text is never HTML', !$('#hits img') && $('#qMsg').textContent.length > 5);
  p.type('#q', 'qa-001');
  ok('code in a result is shown as text', $('#hits').textContent.includes('<title>') && !$$('#hits [role=option] *').some(e => !/^(STRONG|SMALL|SPAN|MARK)$/.test(e.tagName)));
  p.type('#q', 'sql injection');
  p.key($('#q'), 'Enter');
  same('Enter opens the result', [$('#palette').open, p.shown()], [false, ['security']]);
  same('still no script errors', p.errors, []);
}
{
  const p = load({hash: '#sql'});
  same('an old deep link opens its part', p.shown(), ['databases']);
  for (const hash of ['#%', '#%E0%A4%A', '#nope', '#"><img src=x>']) { const q = load({hash}); same(`odd address ${hash} shows the home page`, [q.shown(), q.errors], [[], []]) }
}

console.log('== code examples and vulnerabilities');
{
  const p = load({hash: '#code'}), {$, $$} = p;
  same('ten tasks', $$('#taskTabs button').length, 10);
  for (const b of $$('#taskTabs button').map(x => x.textContent)) {
    p.tab('#taskTabs', b);
    ok(`"${b}" in eleven languages`, $$('#langTabs button').length === 11 && $('#snippets code').textContent.length > 40);
  }
  p.tab('#langTabs', 'Rust');
  ok('focus stays on the chosen tab', p.d.activeElement.textContent === 'Rust' && p.d.activeElement.getAttribute('aria-pressed') === 'true');
  p.pick('#langTwo', 'Swift');
  same('two languages side by side', $$('#snippets figcaption span').map(e => e.textContent), ['Rust', 'Swift']);
  p.lang('uk');
  same('the choice survives a language switch', $$('#snippets figcaption span').map(e => e.textContent), ['Rust', 'Swift']);
  ok('code stays in English', !/[а-яіїєґ]/i.test($('#snippets code').textContent));
  p.lang('en');

  same('twelve vulnerabilities', $$('#vulnTabs button').length, 12);
  for (const b of $$('#vulnTabs button').map(x => x.textContent)) {
    p.tab('#vulnTabs', b);
    for (const l of $$('#vulnLangs button').map(x => x.textContent)) {
      p.tab('#vulnLangs', l);
      const code = $$('#vulnCode code').map(e => e.textContent);
      if (code.length !== 2 || code[0] === code[1] || code.some(c => c.length < 20)) ok(`${b} in ${l}`, false);
    }
    ok(`${b}: risky and safer code in ${$$('#vulnLangs button').length} languages, with CWE and OWASP links`,
      $$('#vulnLangs button').length >= 5 && /^CWE-\d+$/.test($('#vulnText .tags a').textContent) && /^OWASP A\d\d:2025$/.test($('#vulnText .tags a + a').textContent) && $$('#vulnFix h4').length === 2);
  }
  same('OWASP and CWE tables have ten rows', [$$('#t-owasp tr').length, $$('#t-cwe tr').length], [10, 10]);
  same('12 pitfall languages', $$('#pitTabs button').length, 12);
  p.tab('#pitTabs', 'Go');
  ok('pitfalls for the chosen language', /InsecureSkipVerify/.test($('#pitPanel').textContent));
  p.tab('#pitTabs', 'PHP');
  same('a language without reliability items shows two groups', $$('#pitPanel h4').length, 2);
  p.tab('#pcTabs', 'Bash');
  ok('risky and safer pair', /rm \$file/.test($('#pcBox .risky code').textContent) && /rm -- "\$file"/.test($('#pcBox .safer code').textContent));
  for (const b of $$('#sqlTabs button')) { p.tab('#sqlTabs', b.textContent); ok('SQL example: ' + b.textContent, $('#sqlCode code').textContent.length > 30) }
  p.pick('#cmpPick select', 'Kotlin');
  same('language comparison follows the pickers', $$('#cmp thead th').map(e => e.textContent), ['Kotlin', 'Go', 'Rust']);
  const facts = p.w.HUB.shared.languages.list, cards = $$('#fresh-list article');
  same('a card for every language', cards.map(c => c.querySelector('h3').textContent).sort(), facts.map(x => x.name).sort());
  same('the newest release comes first', cards[0].querySelector('h3').textContent, facts.reduce((a, b) => b.released > a.released ? b : a).name);
  ok('cards show the same version as the comparison', cards.every(c => facts.some(x => x.name === c.querySelector('h3').textContent && x.version === c.querySelector('.tags').textContent)));
  ok('flaws used in attacks, newest first', $$('#t-exploited tr').length === p.w.HUB.shared.exploited.list.length && /^CVE-/.test($('#t-exploited td:last-child').textContent));
  ok('the date of the check is shown', $$('.checked').length === 2 && $$('.checked').every(e => /20\d\d/.test(e.textContent)), $('.checked').textContent);
  $('.copy').click();
  same('copying without a clipboard does not fail; no script errors', p.errors, []);
}

console.log('== from a language you know to a new one');
{
  const p = load({hash: '#switch'}), {$, $$} = p, names = p.w.HUB.shared.languages.list.map(x => x.name);
  const text = () => $('#swFacts').textContent, notes = () => $$('#swFacts .watch li').length, both = () => $$('#swCode figcaption span').map(e => e.textContent);
  p.pick('#swFrom', 'Java'); p.pick('#swTo', 'Kotlin');
  ok('advice fits the language already known', /Java libraries work as they are/.test(text()) && !/can't change its type later/.test(text()));
  p.pick('#swFrom', 'Python');
  ok('other advice for another start', !/Java libraries/.test(text()) && /can't change its type later/.test(text()));
  same('the same task in both, focus stays', [both(), p.d.activeElement.id], [['Python', 'Kotlin'], 'swFrom']);
  $('#swSwap').click();
  same('swapping', [$('#swFrom').value, $('#swTo').value, both()], ['Kotlin', 'Python', ['Kotlin', 'Python']]);
  ok('the same language cannot be chosen twice', ![...$('#swTo').options].some(o => o.value === 'Kotlin'));
  const poor = [];
  for (const know of names) for (const learn of names) if (know !== learn) {
    if ($('#swTo').value === know) $('#swSwap').click();
    if ($('#swFrom').value !== know) p.pick('#swFrom', know);
    if ($('#swTo').value !== learn) p.pick('#swTo', learn);
    if ($('#swFrom').value !== know || $('#swTo').value !== learn || notes() < 3 || !$('#swCode pre')) poor.push(`${know} > ${learn}: ${notes()}`);
  }
  same('every pair has at least three pieces of advice and code', poor, []);
  const again = load({hash: '#switch', stored: {plhub: p.w.localStorage.getItem('plhub')}});
  same('the pair is remembered; no script errors', [again.$('#swFrom').value, again.$('#swTo').value, p.errors], [names.at(-1), names.at(-2), []]);
}

console.log('== moving progress');
{
  const old = load({hash: '#transfer', stored: {plhub: JSON.stringify({qbest: {p1: 9}, read: {what: 1}, solved: {coupon: 1}}), 'roles-scores': JSON.stringify({quiz: {intern: 5}})}});
  old.$('#moveCopy').click();
  const file = old.$('#moveText').value;
  const p = load({hash: '#transfer', stored: {plhub: JSON.stringify({qbest: {p1: 4, p2: 3}, 'intern-0': true})}}), {$} = p;
  const give = text => { $('#moveText').value = text; $('#moveLoad').click() };
  const before = p.saved('plhub');
  for (const bad of ['', 'hello', '{"app":"x"}']) { give(bad); if (!/isn't a progress file/.test($('#moveMsg').textContent)) ok(`"${bad}" is refused`, false) }
  same('a wrong file changes nothing', p.saved('plhub'), before);
  give(file);
  const s = p.saved('plhub');
  same('both sets of results are joined', [s.qbest, s.read, s.solved, s['intern-0'], p.saved('roles-scores').quiz], [{p1: 9, p2: 3}, {what: 1}, {coupon: 1}, true, {intern: 5}]);
  same('the same section stays open', p.shown(), ['reference']);
  ok('the page shows them at once, and says so', /^Loaded/.test($('#moveMsg').textContent) && p.d.activeElement.id === 'moveMsg' && $('[data-read="what"]').getAttribute('aria-pressed') === 'true' && /5\/6/.test($('#roleTabs').textContent));
  give(file.replace('"p1": 9', '"p1": "<img src=x onerror=1>"'));
  same('a tampered file cannot add HTML', [p.$$('img').length, p.saved('plhub').qbest.p1, p.errors], [0, 9, []]);
}

console.log('== find the vulnerable line');
{
  const p = load({hash: '#findbug'}), {$, $$, d} = p, tasks = p.w.HUB.examples.findbug, n = tasks.length;
  const line = i => $(`#bugBox [data-line="${i}"]`), fix = i => $(`#bugBox [data-fix="${i}"]`), say = () => d.activeElement.id === 'bugSay' && $('#bugSay').textContent;
  same('a tab for every task, and no name given away', [$$('#bugTabs button').length, $$('#bugTabs button').some(b => /injection|XSS/i.test(b.textContent))], [n, false]);
  ok('nothing to skip to before the first try', !$('#bugBox [data-do]') && !$('#bugBox [data-fix]'));
  const wrong = tasks[0].lines.findIndex((x, i) => i !== tasks[0].bug && /\w/.test(x));
  line(wrong).click();
  ok('a wrong line: feedback, and the line cannot be pressed again', /^Not this line/.test(say()) && !line(wrong) && $('#bugBox [data-do=show]'));
  line(tasks[0].bug).click();
  ok('the right line: feedback, the reason and three fixes', say() === `Found it: line ${tasks[0].bug + 1}.` && $$('#bugBox [data-fix]').length === 3 && !$('#bugBox [data-line]'));
  fix(1).click();
  ok('a wrong fix can be tried once and solves nothing', /^This change/.test(say()) && fix(1).disabled && !fix(0).disabled && !p.saved('plhub')?.solved?.[tasks[0].id]);
  p.lang('uk');
  ok('the task survives a language switch', fix(1).disabled && /[а-яіїєґ]/i.test($('#bugBox .card').textContent));
  p.lang('en');
  fix(0).click();
  ok('the right fix is explained', /^Correct\. .{40}/.test(say()), say());
  same('the right fix is saved', [p.saved('plhub').solved, $('#bugCount').textContent], [{[tasks[0].id]: 1}, `Solved: 1 of ${n}`]);
  $('#bugBox [data-vuln]').click();
  same('the link opens the same vulnerability', [p.shown(), $('#vulnTabs [aria-pressed=true]').dataset.v], [['security'], tasks[0].vuln]);
  for (let i = 1; i < n; i++) {
    $('#bugBox [data-do=next]').click();
    line(tasks[i].bug).click(); fix(0).click();
    if (!p.saved('plhub').solved[tasks[i].id]) ok('solve ' + tasks[i].id, false);
  }
  same('all tasks can be solved one after another', [$('#bugCount').textContent, $$('#bugTabs button').every(b => b.textContent.startsWith('✓'))], [`Solved: ${n} of ${n}`, true]);
  $('#bugBox [data-do=again]').click();
  ok('a solved task can be started again', $('#bugBox [data-line]') && !$('#bugBox [data-fix]') && d.activeElement.matches('#bugBox button'));
  const other = load({hash: '#findbug', stored: {plhub: p.w.localStorage.getItem('plhub')}});
  same('solved tasks are remembered', other.$('#bugCount').textContent, `Solved: ${n} of ${n}`);
  $('#reset').click(); $('#reset').click();
  same('clearing progress clears the tasks', [$('#bugCount').textContent, $$('#bugBox [data-fix]').length, p.errors], [`Solved: 0 of ${n}`, 0, []]);
}

console.log('== quizzes, exam and progress');
{
  const p = load({hash: '#quiz-1'}), {$, $$, d} = p;
  const answer = (card, right, list) => { const q = list[Number(card.dataset.i)]; [...card.querySelectorAll('.opt')].find(b => (Number(b.dataset.j) === q[2]) === right).click() };
  const data = l => p.w.HUB.text[l].data;
  const cards = key => $$(`[data-quiz="${key}"] .card`);
  answer(cards('p1')[0], true, data('en').quizzes.p1);
  ok('answering moves focus to the explanation', d.activeElement.classList.contains('why') && !d.activeElement.hidden);
  answer(cards('p1')[1], false, data('en').quizzes.p1);
  same('a wrong answer comes back tomorrow, not today', [$$('#reviewQ .card').length, $('#reviewCount').textContent, p.saved('plhub').missed['p1-1'][0]], [0, 'To review today: 0', 0]);
  ok('the answer and the review section say when', /will come back on/.test(d.activeElement.textContent) && /^Waiting for their day: 1\./.test($('#reviewNext').textContent) && $('#reviewEmpty').hidden);
  p.lang('pl');
  ok('answers survive a language switch', [0, 1].every(i => cards('p1')[i].querySelector('.opt:disabled')) && !cards('p1')[2].querySelector('.opt:disabled'));
  p.lang('en');
  for (const [key, list] of Object.entries(data('en').quizzes)) {
    for (const c of cards(key)) if (!c.querySelector('.opt:disabled')) answer(c, true, list);
    const n = list.length, right = key === 'p1' ? n - 1 : n;
    same(`quiz ${key}: ${right} of ${n}`, [$(`[data-quiz="${key}"] .score`).textContent, p.saved('plhub').qbest[key]], [`Score: ${right} / ${n}`, right]);
  }
  const programs = cards('out').map(c => [c.querySelector('figcaption span').textContent, c.querySelector('pre').textContent.length > 20]);
  same('a program in each of twelve languages in the output quiz', [new Set(programs.map(x => x[0])).size, programs.every(x => x[1])], [12, true]);
  const before = p.saved('plhub').missed;
  $('#reviewEarly').click();
  answer($('#reviewQ .card'), true, [data('en').quizzes.p1[1]]);
  same('practising early keeps the date', [Object.keys(before), p.saved('plhub').missed], [['p1-1'], before]);
  {
    const day = before['p1-1'][1] - 1, q = load({stored: {plhub: JSON.stringify({missed: {'p1-0': 1, 'p1-1': [1, day], 'p1-2': [2, day - 5], 'p1-3': [0, day + 1]}})}});
    const list = q.w.HUB.text.en.data.quizzes.p1, shown = () => q.$$('#reviewQ .card');
    same('due questions are listed, also those saved by an earlier version', [shown().length, q.$('#summary .stat:last-child .v').textContent], [3, '3']);
    shown().forEach((c, i) => answer(c, i !== 1, list));
    same('right answers move on, a mistake starts again, the third right answer clears', q.saved('plhub').missed, {'p1-0': [1, day + 3], 'p1-1': [0, day + 1], 'p1-3': [0, day + 1]});
    ok('the reader is told that a question is learned', /Learned/.test(shown()[2].textContent) && !/Learned/.test(shown()[0].textContent));
    ok('the home page shows what is waiting', /^Waiting: 3\. Next: /.test(q.$('#summary .stat:last-child .w').textContent), q.$('#summary').textContent);
    q.lang('uk');
    same('review answers survive a language switch', [shown().filter(c => c.querySelector('.opt:disabled')).length, q.errors], [3, []]);
  }

  const exam = data('en').exam, n = exam.length;
  same('the exam has 20 questions', n, 20);
  $('#examSubmit').click();
  ok('an unfinished exam is not graded', $('#examResult').hidden && /0 answered/.test($('#examMsg').textContent));
  $$('#examQ .card').forEach((c, i) => answer(c, i >= 7, exam));
  $('#examSubmit').click();
  ok('13 of 20 does not pass, and focus moves to the result', /13 \/ 20 \(65%\): not passed/.test($('#examResult').textContent) && d.activeElement === $('#examResult'), $('#examResult').textContent);
  p.lang('es');
  ok('a graded exam survives a language switch', !$('#examResult').hidden && $$('#examQ .opt.ok').length === n);
  p.lang('en');
  $('#examSubmit').click();
  $$('#examQ .card').forEach((c, i) => answer(c, i >= 6, exam));
  $('#examSubmit').click();
  ok('14 of 20 passes', /14 \/ 20 \(70%\): passed/.test($('#examResult').textContent), $('#examResult').textContent);

  $('ul.checks[data-lv="secure"] input').click();
  $('[data-read="what"]').click();
  p.lang('uk');
  ok('ticks and read marks survive a language switch', $('ul.checks[data-lv="secure"] input').checked && $('[data-read="what"]').getAttribute('aria-pressed') === 'true');
  p.lang('en');
  const again = load({stored: {plhub: p.w.localStorage.getItem('plhub')}});
  ok('progress is restored on the next visit', /14 \/ 20/.test(again.$('#summary').textContent) && /9 \/ 9/.test(again.$('#summary').textContent) && /Continue/.test(again.$('#continue').textContent), again.$('#summary').textContent);
  $('#reset').click();
  ok('clearing progress asks first', p.saved('plhub').examBest === 14);
  $('#reset').click();
  same('the second press clears it', p.saved('plhub'), {qbest: {}, missed: {}, read: {}, solved: {}});
  same('no script errors', p.errors, []);

  const evil = '<img src=x onerror=alert(1)>';
  const hostile = load({stored: {plhub: JSON.stringify({examBest: evil, qbest: {p1: evil}, missed: {[evil]: 1, 'zz-1': 1, 'p1-99': 1}, last: evil, codeLang: evil}),
    'roles-scores': JSON.stringify({quiz: {intern: evil}}), 'roles-role': JSON.stringify(evil), 'app-lang': JSON.stringify('constructor'), 'plhub-theme': evil}});
  same('tampered storage cannot add HTML or break the page', [hostile.$$('img').length, hostile.errors], [0, []]);
  const broken = load({stored: {plhub: '{not json', 'roles-scores': 'null', 'roles-role': '7'}});
  same('unreadable storage starts fresh', [broken.errors, broken.$('#summary .v').textContent], [[], '0 / 9']);
}

console.log('== role modules');
{
  const p = load({hash: '#roles'}), {$, $$} = p;
  for (const id of ['intern', 'junior', 'mid']) {
    $(`#roleTabs [data-v="${id}"]`).click();
    ok(`${id}: lessons, 6 quiz and 12 exam questions`, $$('#roleMain .lesson').length >= 5 && $$('#roleQuizQ .card').length === 6 && $$('#roleExamQ .card').length === 12);
    for (const tabs of $$('#roleMain .lesson .tabs').map(x => x.id)) {
      $$(`#${tabs} button`).at(-1).click();
      ok(`${tabs}: the last example is shown`, $(`#${tabs} button:last-child`).getAttribute('aria-pressed') === 'true' && $(`#${tabs} + figure code`).textContent.length > 20);
    }
  }
  $('#roleQuizQ .opt').click();
  p.lang('uk');
  same('role answers survive a language switch', $$('#roleQuizQ .why:not([hidden])').length, 1);
  same('no script errors', p.errors, []);
}

console.log('== calculators and tables');
{
  const p = load({hash: '#testing'}), {$, $$} = p;
  const bva = () => $$('#t-bva tr').map(r => [...r.children].map(c => c.textContent));
  same('boundary values for 18 to 65', bva().map(r => [r[0], r[2]]), [['17', 'Rejected'], ['18', 'Accepted'], ['19', 'Accepted'], ['64', 'Accepted'], ['65', 'Accepted'], ['66', 'Rejected']]);
  for (const [lo, hi] of [['5', '3'], ['', '3'], ['1.5', '3'], ['1', '9999999999']]) {
    p.type('#bvaMin', lo); p.type('#bvaMax', hi);
    ok(`range "${lo}" to "${hi}" shows a message`, bva().length === 0 && $('#bvaMsg').textContent.length > 10);
  }
  p.type('#bvaMin', '1'); p.type('#bvaMax', '5');
  p.lang('uk');
  same('typed values survive a language switch', [$('#bvaMin').value, bva().length], ['1', 6]);
  p.lang('en');
  for (const [i, l, row, band] of [[5, 4, 0, 'Critical'], [4, 4, 1, 'High'], [3, 3, 2, 'Medium'], [1, 1, 4, 'Informational']]) {
    p.type('#sevI', String(i)); p.type('#sevL', String(l));
    ok(`${i} × ${l} is ${band}`, $$('#t-sev tr').findIndex(r => r.getAttribute('aria-current')) === row && $('#sevOut').textContent.endsWith(`= ${i * l}: ${band}`) && $$('#t-sev .hit').length === 1, $('#sevOut').textContent);
  }
  const term = $$('#t-term tr');
  ok('terminal table: 10 rows of 4 cells, commands escaped', term.length === 10 && term.every(r => r.children.length === 4) && $('#t-term').textContent.includes("awk '$2 != 0'"));
  const n = $$('#gloss dt').length;
  p.type('#glossFilter', 'deadlock');
  same('the glossary filter', [n, $$('#gloss dt').map(e => e.textContent)], [32, ['Deadlock']]);
  p.type('#glossFilter', 'zzzz');
  ok('a filter with no match says so', $('#glossMsg').textContent.length > 5);
  same('no script errors', p.errors, []);
}

console.log('== every language');
{
  const p = load(), {$$, d} = p;
  const text = {};
  for (const l of LANGS) {
    p.lang(l);
    const count = {}; for (const e of $$('[id]')) count[e.id] = (count[e.id] || 0) + 1;
    same(`${l}: no duplicate ids`, Object.keys(count).filter(k => count[k] > 1), []);
    const named = e => e.textContent.trim() || e.getAttribute('aria-label') || e.labels?.length;
    same(`${l}: every control has a name`, $$('button,a[href],input,select').filter(e => !named(e)).map(e => e.outerHTML.slice(0, 90)), []);
    same(`${l}: no broken links in the page`, $$('a[href^="#"]').filter(a => !d.getElementById(a.getAttribute('href').slice(1))).map(a => a.getAttribute('href')), []);
    same(`${l}: external links are HTTPS and isolated`, $$('a[href]:not([href^="#"])').filter(a => !a.href.startsWith('https://') || a.target !== '_blank' || !/noopener/.test(a.rel)).map(a => a.href), []);
    same(`${l}: no empty table cells`, $$('tbody tr').filter(r => [...r.children].some(c => !c.textContent.trim())).map(r => r.textContent.slice(0, 60)), []);
    ok(`${l}: no placeholder or undefined left in the text`, !/\{\w+\}(?![^<]*<\/code)|undefined|\[object/.test($$('#parts p, #parts h2, #parts h3, #nav, #home').map(e => e.cloneNode(true)).map(e => { e.querySelectorAll('code,pre').forEach(c => c.remove()); return e.textContent }).join(' ')));
    same(`${l}: page language`, [d.documentElement.lang, $$('#parts section').length], [l, SECTIONS.length]);
    text[l] = Object.fromEntries($$('#parts section').map(s => [s.id, s.querySelector('h2').textContent]));
  }
  for (const l of LANGS.slice(1)) same(`${l}: section titles are translated`, SECTIONS.filter(id => text[l][id] === text.en[id] && !['glossary'].includes(id)), []);
  same('no script errors', p.errors, []);
}

/* On claude.ai the host saves the file. Whatever it answers, the page works and the progress can be taken along. */
async function savingOnClaude() {
  console.log('== saving the progress file on claude.ai');
  const given = [], files = {save: async f => { given.push(f) }}, settle = () => new Promise(r => setTimeout(r, 20));
  const hosts = {
    'the file is given to claude.ai': [true, {use(name) { return Promise.resolve(this && name === 'downloads' ? files : null) }}],
    'declined: shown as text': [false, {use: async () => ({save: async () => { throw new Error('declined') }})}],
    'not available: shown as text': [false, {use: async () => null}],
    'refused: shown as text': [false, {use: async () => { throw new Error('no') }}],
    'broken: shown as text': [false, {use() { throw new Error('no') }}],
  };
  for (const [name, [saved, claude]] of Object.entries(hosts)) {
    const p = load({claude});
    await settle();
    p.$('#moveSave').click();
    await settle();
    same(name, [p.errors, p.$('#moveMsg').hidden, p.$('#moveText').value.includes('"app"')], [[], false, !saved]);
  }
  ok('the file has a name and the progress in it', given.length === 1 && /^programming-languages-hub-\d{4}-\d\d-\d\d\.json$/.test(given[0].filename) && given[0].data.includes('"app"'), JSON.stringify(given));
}

savingOnClaude().then(() => {
  console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
  process.exit(failed ? 1 : 0);
});
