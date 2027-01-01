/* Progress kept in this browser. Anything read back is untrusted: only the expected shapes survive. */
const isCount = v => Number.isInteger(v) && v >= 0;
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const pick = (v, ok) => Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([k, x]) => ok(k, x)));

export function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode or full storage: progress lasts until the tab closes */ }
}

/** Checklist ticks are stored at the top level ("intern-3": true); everything else has a named field. */
export function cleanProgress(raw) {
  const v = isObject(raw) ? raw : {};
  const out = pick(v, (k, x) => /^[a-z]+-\d+$/.test(k) && x === true);
  out.qbest = pick(v.qbest, (k, x) => /^[a-z0-9]+$/.test(k) && isCount(x));
  out.missed = Object.fromEntries(Object.keys(pick(v.missed, k => /^[a-z0-9]+-\d+$/.test(k))).map(k => [k, 1]));
  out.read = Object.fromEntries(Object.keys(pick(v.read, k => /^[a-z0-9-]+$/.test(k))).map(k => [k, 1]));
  out.solved = Object.fromEntries(Object.keys(pick(v.solved, k => /^[a-z-]+$/.test(k))).map(k => [k, 1]));
  if (isCount(v.examBest)) out.examBest = v.examBest;
  for (const k of ['codeLang', 'codeLang2', 'last']) if (typeof v[k] === 'string' && v[k].length < 40) out[k] = v[k];
  return out;
}
export function cleanScores(raw) {
  const best = v => pick(v, (_, x) => isCount(x));
  return {quiz: best(raw?.quiz), exam: best(raw?.exam)};
}

export const progress = cleanProgress(read('plhub'));
export const save = () => write('plhub', progress);
export function clearProgress() {
  for (const k of Object.keys(progress)) delete progress[k];
  Object.assign(progress, cleanProgress({}));
  save();
}
