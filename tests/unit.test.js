// Tests for the modules that need no page. Run: node --test tests/unit.test.js   (Node 22.7 or newer, no packages)
const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.window = {HUB: {layout: {parts: [], quizzes: {}, levels: {}}, names: {en: 'English', uk: 'Українська'}, examples: {}, shared: {},
  text: {en: {ui: {hi: 'Hi {n}'}, data: {}, sections: {}}, uk: {ui: {hi: 'Привіт {n}'}, data: {}, sections: {}}}}};
const load = name => import(`../src/js/${name}.js`);

test('stored progress: only the expected shapes survive', async () => {
  const {cleanProgress, cleanScores} = await load('store');
  const evil = '<img src=x onerror=alert(1)>';
  const clean = cleanProgress({'intern-0': true, 'intern-1': evil, [evil]: true, qbest: {p1: 3, p2: evil, p3: -1, p4: 1.5}, missed: {'p1-2': evil, 'p1-3': 1, 'p1-4': [1, 20000], 'p1-5': [3, 20000], 'p1-6': [0, evil], [evil]: 1},
    read: {what: evil, 'quiz-1': 1}, solved: {'log-archive': evil, [evil]: 1}, examBest: evil, last: 5, codeLang: 'Go', extra: 1});
  assert.deepEqual(clean, {'intern-0': true, qbest: {p1: 3}, missed: {'p1-2': [0, 0], 'p1-3': [0, 0], 'p1-4': [1, 20000], 'p1-5': [0, 0], 'p1-6': [0, 0]}, read: {what: 1, 'quiz-1': 1}, solved: {'log-archive': 1}, codeLang: 'Go'});
  for (const bad of [null, undefined, 1, 'x', [], [1]]) {
    assert.deepEqual(cleanProgress(bad), {qbest: {}, missed: {}, read: {}, solved: {}});
    assert.deepEqual(cleanScores(bad), {quiz: {}, exam: {}});
  }
  assert.deepEqual(cleanScores({quiz: {intern: 4, junior: evil}, exam: null}), {quiz: {intern: 4}, exam: {}});
});

test('missed questions come back after 1, 3 and 7 days', async () => {
  const {after, isDue, isoDay, today} = await load('schedule');
  let entry = after(undefined, false, 100);
  assert.deepEqual(entry, [0, 101]);
  assert.deepEqual([isDue(entry, 100), isDue(entry, 101), isDue(entry, 150)], [false, true, true]);
  assert.deepEqual(after(entry, true, 100), entry);   // practising early does not move the date
  entry = after(entry, true, 101);
  assert.deepEqual(entry, [1, 104]);
  assert.deepEqual(after(entry, false, 104), [0, 105]);
  entry = after(entry, true, 110);                    // late is fine: the gap counts from the answer
  assert.deepEqual(entry, [2, 117]);
  assert.equal(after(entry, true, 117), undefined);
  assert.equal(after(undefined, true, 100), undefined);
  assert.equal(isDue([0, 5000], 100), true);          // the clock was wrong when it was saved
  assert.equal(today(new Date(2027, 0, 1, 0, 1)), today(new Date(2027, 0, 1, 23, 59)));
  assert.equal(isoDay(today(new Date(2027, 0, 1, 0, 1))), '2027-01-01');
});

test('a progress file: joins without losing anything and trusts nothing', async () => {
  const {cleanProgress, fromFile, mergeProgress, mergeScores, toFile} = await load('store');
  const mine = cleanProgress({'intern-0': true, qbest: {p1: 3, p2: 5}, missed: {'p1-1': [1, 110], 'p1-2': [0, 101]}, read: {what: 1}, last: 'sql'});
  const theirs = cleanProgress({'mid-1': true, qbest: {p1: 7}, missed: {'p1-1': [0, 105], 'p1-3': [0, 1]}, solved: {coupon: 1}, examBest: 12, last: 'what'});
  const both = mergeProgress(mine, theirs);
  assert.deepEqual(both, {'intern-0': true, 'mid-1': true, qbest: {p1: 7, p2: 5}, missed: {'p1-1': [0, 105], 'p1-2': [0, 101], 'p1-3': [0, 1]}, read: {what: 1}, solved: {coupon: 1}, examBest: 12, last: 'sql'});
  assert.deepEqual(mergeProgress(both, theirs), both);   // opening the same file twice changes nothing
  assert.deepEqual(mergeScores({quiz: {intern: 4}, exam: {}}, {quiz: {intern: 2, mid: 1}, exam: {junior: 9}}), {quiz: {intern: 4, mid: 1}, exam: {junior: 9}});
  const scores = {quiz: {intern: 4}, exam: {}};
  assert.deepEqual(fromFile(toFile(both, scores, '2027-01-01')), {progress: both, scores});
  const evil = '<img src=x onerror=alert(1)>', file = v => JSON.stringify({app: 'programming-languages-hub', format: 1, ...v});
  assert.deepEqual(fromFile(file({progress: {qbest: {p1: evil}, last: 5, [evil]: true}, scores: {quiz: {intern: evil}}})), {progress: cleanProgress({}), scores: {quiz: {}, exam: {}}});
  assert.equal(({}).polluted, undefined, fromFile('{"app":"programming-languages-hub","format":1,"progress":{"__proto__":{"polluted":1}}}'));
  for (const bad of ['', 'x', 'null', '[]', '{}', '{"app":"other","format":1}', file({format: 2}), file({x: 'y'.repeat(200_001)})]) assert.equal(fromFile(bad), null);
});

test('advice for a new language depends on the one you know', async () => {
  const {applies} = await load('switch');
  const java = {name: 'Java', typing: ['static', 'nominal'], mem: ['gc']};
  for (const [condition, yes] of [['', true], ['=Java,Kotlin', true], ['=Kotlin', false], ['mem:rc,gc', true], ['mem:manual', false], ['!typing:nullsafe', true], ['!typing:static', false]]) assert.equal(applies(condition, java), yes, condition);
});

test('pass mark is 70 %, rounded up', async () => {
  const {passMark} = await load('quiz');
  assert.deepEqual([10, 12, 17, 20].map(passMark), [7, 9, 12, 14]);
});

test('translation: placeholders are filled and a missing text is an error', async () => {
  const {t, setLanguage, language} = await load('i18n');
  setLanguage('uk');
  assert.equal(t('hi', {n: 0}), 'Привіт 0');
  setLanguage('__proto__');
  assert.equal(language(), 'uk');
  assert.throws(() => t('nope'), /nope/);
});

test('boundary values', async () => {
  const {boundaries} = await load('reference');
  assert.deepEqual(boundaries(18, 65).map(r => [r[0], r[2]]), [[17, false], [18, true], [19, true], [64, true], [65, true], [66, false]]);
  assert.deepEqual(boundaries(1, 2), [[0, 'min − 1', false], [1, 'min / max − 1', true], [2, 'min + 1 / max', true], [3, 'max + 1', false]]);
});

test('search: every word must match and titles win', async () => {
  const {rank} = await load('palette');
  const e = (title, text) => ({title, t: title.toLowerCase(), x: text.toLowerCase()});
  const list = [e('Concurrency', 'threads and the event loop'), e('Java', 'virtual threads'), e('JavaScript', 'event loop'), e('SQL injection', 'a query')];
  const names = q => rank(list, q).map(x => x.title);
  assert.deepEqual(names('java'), ['Java', 'JavaScript']);
  assert.deepEqual(names('EVENT loop'), ['Concurrency', 'JavaScript']);
  assert.deepEqual(names('injection'), ['SQL injection']);
  assert.deepEqual(names('java query'), []);
  assert.deepEqual(names('   '), []);
  assert.deepEqual(names('.*'), []);
});

test('highlighting never changes the code and always escapes it', async () => {
  const {highlight} = await load('highlight');
  const fs = require('node:fs'), path = require('node:path');
  const text = html => html.replace(/<\/?span[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const LABEL = {py: 'Python', js: 'JavaScript', ts: 'TypeScript', java: 'Java', kt: 'Kotlin', cs: 'C#', go: 'Go', rs: 'Rust', cpp: 'C++', swift: 'Swift', php: 'PHP', rb: 'Ruby', sql: 'SQL', sh: 'Bash', yml: 'YAML'};
  const root = path.join(__dirname, '../src/examples');
  let n = 0;
  for (const f of fs.readdirSync(root, {recursive: true})) {
    const label = LABEL[path.extname(f).slice(1)];
    if (!label) continue;
    const code = fs.readFileSync(path.join(root, f), 'utf8'), html = highlight(code, label);
    assert.equal(text(html), code, f);
    assert.equal(/<(?!\/?span)/.test(html), false, f);
    n++;
  }
  assert.ok(n > 150, `only ${n} files`);
  assert.match(highlight('x = "a#b"  # note', 'Python'), /<span class="t-s">&quot;a#b&quot;<\/span>  <span class="t-c"># note<\/span>/);
  assert.match(highlight("fn f<'a>(s: &'a str)", 'Rust'), /&lt;&#39;a&gt;/);
});
