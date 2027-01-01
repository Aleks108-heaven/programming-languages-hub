/* Progress kept in this browser. Anything read back is untrusted: only the expected shapes survive. */
import {GAPS} from './schedule.js';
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
  // earlier versions stored 1 instead of [stage, day]: those questions are due now
  out.missed = Object.fromEntries(Object.entries(pick(v.missed, k => /^[a-z0-9]+-\d+$/.test(k))).map(([k, x]) =>
    [k, Array.isArray(x) && x.length === 2 && x.every(isCount) && x[0] < GAPS.length ? x : [0, 0]]));
  out.read = Object.fromEntries(Object.keys(pick(v.read, k => /^[a-z0-9-]+$/.test(k))).map(k => [k, 1]));
  out.solved = Object.fromEntries(Object.keys(pick(v.solved, k => /^[a-z-]+$/.test(k))).map(k => [k, 1]));
  if (isCount(v.examBest)) out.examBest = v.examBest;
  for (const k of ['codeLang', 'codeLang2', 'last', 'know', 'learn']) if (typeof v[k] === 'string' && v[k].length < 40) out[k] = v[k];
  return out;
}
export function cleanScores(raw) {
  const best = v => pick(v, (_, x) => isCount(x));
  return {quiz: best(raw?.quiz), exam: best(raw?.exam)};
}

/** Join progress from another device. Nothing is lost: ticks add up, and the better result of each test stays.
    A question missed on both devices keeps the earlier date. */
export function mergeProgress(mine, theirs) {
  const best = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));
  const out = {...theirs, ...mine, qbest: best(mine.qbest, theirs.qbest), read: {...theirs.read, ...mine.read}, solved: {...theirs.solved, ...mine.solved}, missed: {...theirs.missed, ...mine.missed}};
  for (const [k, entry] of Object.entries(theirs.missed)) if (entry[1] < out.missed[k][1]) out.missed[k] = entry;
  const exam = best({e: mine.examBest}, {e: theirs.examBest}).e;
  if (mine.examBest != null || theirs.examBest != null) out.examBest = exam;
  return out;
}
export const mergeScores = (mine, theirs) => Object.fromEntries(['quiz', 'exam'].map(k => [k, mergeProgress({qbest: mine[k], missed: {}}, {qbest: theirs[k], missed: {}}).qbest]));

/** The file a reader carries to another device. */
const APP = 'programming-languages-hub';
export const toFile = (p, s, savedOn) => JSON.stringify({app: APP, format: 1, savedOn, progress: p, scores: s}, null, 1);
/** What a file holds, or null when it isn't ours. The content is as untrusted as anything else that was stored. */
export function fromFile(text) {
  if (text.length > 200_000) return null;
  let v;
  try { v = JSON.parse(text) } catch { return null }
  return v?.app === APP && v.format === 1 ? {progress: cleanProgress(v.progress), scores: cleanScores(v.scores)} : null;
}

export const progress = cleanProgress(read('plhub'));
export const save = () => write('plhub', progress);
export const scores = cleanScores(read('roles-scores'));
export const saveScores = () => write('roles-scores', scores);
export function addProgress(other) {
  Object.assign(progress, mergeProgress(progress, other.progress));
  Object.assign(scores, mergeScores(scores, other.scores));
  save();
  saveScores();
}
export function clearProgress() {
  for (const k of Object.keys(progress)) delete progress[k];
  Object.assign(progress, cleanProgress({}));
  save();
}
