let nums = [1, 2, 3, 4, 5, 6]
let total = nums.filter { $0 % 2 == 0 }.reduce(0, +)
print(total) // 12
