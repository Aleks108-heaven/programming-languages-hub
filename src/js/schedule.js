/* When a missed question comes back: after 1 day, then 3, then 7. An entry is [right answers so far, day it is due]. */
export const GAPS = [1, 3, 7];
const DAY = 864e5;

/** Days are numbered by the reader's own calendar, so a question due "tomorrow" is there after midnight. */
export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 6e4) / DAY);
export const isoDay = n => new Date(n * DAY).toISOString().slice(0, 10);

/** A date further away than the longest gap means the clock was wrong once: ask now instead of never. */
export const isDue = ([, due], now) => due <= now || due > now + GAPS.at(-1);

/** The entry after an answer; undefined when the question is learned or was never missed.
    A right answer before the day it is due changes nothing: it says little about memory. */
export function after(entry, right, now) {
  if (!right) return [0, now + GAPS[0]];
  if (!entry || !isDue(entry, now)) return entry;
  const stage = entry[0] + 1;
  return stage < GAPS.length ? [stage, now + GAPS[stage]] : undefined;
}
