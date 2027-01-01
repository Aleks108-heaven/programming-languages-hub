import assert from "node:assert/strict";
import { test } from "node:test";
import { discount } from "./pricing.ts";

const cases: [age: number, expected: number][] = [
  [17, 0],  // just below the boundary
  [18, 10], // on the boundary
  [65, 10], // on the boundary
  [66, 20], // just above
];

for (const [age, expected] of cases) {
  test(`discount for age ${age}`, () => assert.equal(discount(age), expected));
}

test("a negative age is rejected", () => {
  assert.throws(() => discount(-1), RangeError);
});
