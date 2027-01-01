/* Small DOM helpers shared by every module. */
export const byId = id => document.getElementById(id);
export const all = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/** Fill a table body. Cells are HTML from the content files, never user input. */
export function rows(id, data) {
  byId(id).innerHTML = data.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('');
}

/** A row of toggle buttons. `items` is [[value, label], ...]; labels are HTML. */
export function tabs(items, current) {
  return items.map(([v, label]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${v === current}">${label}</button>`).join('');
}

/** Redrawing a tab row replaces the pressed button: put focus back so keyboard users keep their place. */
export function onTab(id, pick) {
  const box = byId(id);
  box.onclick = e => {
    const b = e.target.closest('button[data-v]');
    if (!b) return;
    pick(b.dataset.v);
    box.querySelector('[aria-pressed="true"]')?.focus();
  };
}

/** Bar sizes are set from script because the Content-Security-Policy allows no style attributes. */
export function paintBars(root = document) {
  for (const e of all('[data-w]', root)) e.style.width = e.dataset.w + '%';
}

/** Tables and code can be scrolled sideways: make them reachable by keyboard, but only while they overflow. */
export function markScrollable() {
  for (const e of all('.tw, pre.code')) {
    if (e.scrollWidth > e.clientWidth + 1) e.tabIndex = 0; else e.removeAttribute('tabindex');
  }
}
