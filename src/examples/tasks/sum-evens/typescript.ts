const nums: number[] = [1, 2, 3, 4, 5, 6];
const total = nums.filter((n) => n % 2 === 0).reduce((acc, n) => acc + n, 0);
console.log(total); // 12
