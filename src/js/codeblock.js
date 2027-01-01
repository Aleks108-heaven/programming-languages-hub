/* One look and one copy button for every piece of code on the page. */
import {esc} from './dom.js';
import {highlight} from './highlight.js';
import {t} from './i18n.js';

/** `tone` is '', 'risky' or 'safer'; the caption says it in words, colour only repeats it. */
export function codeBlock(label, code, {tone = '', caption = esc(label)} = {}) {
  return `<figure class="codebox ${tone}"><figcaption><span>${caption}</span><button type="button" class="copy">${t('copy')}</button></figcaption>` +
    `<pre class="code"><code>${highlight(code, label)}</code></pre></figure>`;
}
export const pairBlock = (label, [bad, good]) => '<div class="pair">' +
  codeBlock(label, bad, {tone: 'risky', caption: t('riskyLabel')}) + codeBlock(label, good, {tone: 'safer', caption: t('saferLabel')}) + '</div>';

export function copyFrom(button) {
  const done = ok => { button.textContent = t(ok ? 'copied' : 'copyFailed') };
  const text = button.closest('.codebox').querySelector('code').textContent;
  try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)) } catch { done(false) }
}
