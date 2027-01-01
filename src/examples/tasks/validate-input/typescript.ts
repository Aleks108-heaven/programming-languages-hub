function isWorkingAge(age: number): boolean {
  if (!Number.isInteger(age) || age < 0) {
    throw new RangeError(`age must be a non-negative integer, got ${age}`);
  }
  return age >= 18 && age <= 65;
}

console.log(isWorkingAge(18), isWorkingAge(66)); // true false
