// Layout, Content-Security-Policy and accessibility of the built page, checked in Chrome. Usage: node tests/layout.js [en,uk,pl,es]
// Needs puppeteer-core and axe-core (npm install --no-save ...) and Chrome: set CHROME_PATH if it is not found. Exits 1 if any check fails.
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const page = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/').replace(/^\//, '');
const chrome = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/opt/google/chrome/chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => fs.existsSync(f));
if (!chrome) { console.error('Chrome not found: set CHROME_PATH'); process.exit(1) }

// Every language at every width; themes alternate so that both are covered in every language
const RUNS = ['en', 'uk', 'pl', 'es'].flatMap((lang, i) => [[320, 700], [390, 844], [820, 1100], [1440, 900]].map(([w, h], j) => ({lang, w, h, theme: (i + j) % 2 ? 'dark' : 'light'})))
  .filter(r => !process.argv[2] || process.argv[2].split(',').includes(r.lang));

async function check(browser, {lang, w, h, theme}) {
  const name = `${lang} ${w}px ${theme}`, found = [], ctx = await browser.createBrowserContext(), tab = await ctx.newPage();
  tab.on('pageerror', e => found.push('script error: ' + e.message));
  tab.on('console', m => { if (['error', 'warn'].includes(m.type())) found.push('console: ' + m.text()) });
  tab.on('request', r => { if (!/^(file|data):/.test(r.url())) found.push('network request: ' + r.url()) });
  await tab.setViewport({width: w, height: h, isMobile: w < 900, hasTouch: w < 900});
  await tab.emulateMediaFeatures([{name: 'prefers-color-scheme', value: theme}, {name: 'prefers-reduced-motion', value: 'reduce'}]);
  await tab.evaluateOnNewDocument(l => localStorage.setItem('app-lang', JSON.stringify(l)), lang);
  await tab.goto(page, {waitUntil: 'load'});
  await tab.evaluate(() => document.fonts.ready);
  await tab.evaluate(axe);
  const parts = await tab.$$eval('#parts > .part', e => e.map(x => x.id));
  for (const id of ['home', ...parts]) {
    found.push(...await tab.evaluate(async id => {
      const out = [];
      if (id !== 'home') document.querySelector(`#partCards a[href="#${id}"]`).click();
      for (const d of document.querySelectorAll('details')) d.open = true;
      for (const b of document.querySelectorAll(`#${id} .quiz .card:first-child .opt:first-child`)) b.click();   // show a marked answer too
      if (id === 'part-security') {   // a wrong line, a wrong fix and the solved task
        const press = s => document.querySelector(`#bugBox ${s}`).click();
        for (const s of ['[data-line]', '[data-do=show]', '[data-fix="1"]', '[data-fix="0"]']) press(s);
      }
      if (id === 'part-reference') for (const b of ['#moveCopy', '#moveLoad']) document.querySelector(b).click();
      await new Promise(r => requestAnimationFrame(() => setTimeout(r)));
      const width = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > width) out.push(`${id}: the page is ${document.documentElement.scrollWidth}px wide`);
      const box = document.getElementById(id);
      for (const e of [...box.querySelectorAll('*'), ...document.querySelectorAll('.appbar *')]) {
        if (e.closest('.tw, pre, .searchbtn, .brand')) continue;   // these scroll on their own
        const r = e.getBoundingClientRect();
        if (r.width && (r.right > width + 1 || r.left < -1)) { out.push(`${id}: ${e.tagName}.${e.className} sticks out of the screen`); break }
        if (e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).overflowX === 'hidden') out.push(`${id}: cut off text "${e.textContent.slice(0, 40)}"`);
      }
      const result = await window.axe.run(document, {runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations']});
      for (const v of result.violations) out.push(`${id}: axe ${v.id} (${v.impact}) ×${v.nodes.length}: ${v.nodes[0].html.slice(0, 110)} ${v.nodes[0].any[0]?.message ?? ''}`);
      return out;
    }, id));
  }
  await ctx.close();
  return [name, [...new Set(found)]];
}

(async () => {
  const browser = await puppeteer.launch({executablePath: chrome, headless: true, args: process.env.CI ? ['--no-sandbox'] : []});
  let failed = 0;
  const queue = [...RUNS];
  await Promise.all(Array.from({length: 4}, async () => {
    for (let run; (run = queue.shift());) {
      const [name, found] = await check(browser, run);
      console.log(`${found.length ? 'FAIL' : 'PASS'} ${name}${found.map(x => '\n     ' + x).join('')}`);
      failed += found.length ? 1 : 0;
    }
  }));
  await browser.close();
  console.log(failed ? `\n${failed} of ${RUNS.length} runs failed` : `\nall ${RUNS.length} runs passed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
