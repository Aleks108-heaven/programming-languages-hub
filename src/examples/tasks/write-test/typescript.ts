// Run: node --test age.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";

function isWorkingAge(age: number): boolean {
  if (!Number.isInteger(age) || age < 0) {
    throw new RangeError(`age must be a non-negative integer, got ${age}`);
  }
  return age >= 18 && age <= 65;
}

for (const [age, expected] of [[17, false], [18, true], [65, true], [66, false]] as const) {
  test(`age ${age} gives ${expected}`, () => {
    assert.equal(isWorkingAge(age), expected);
  });
}

test("a negative age is refused", () => {
  assert.throws(() => isWorkingAge(-1), RangeError);
});
