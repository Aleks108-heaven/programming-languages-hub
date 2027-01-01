nums = [1, 2, 3, 4, 5, 6]
total = nums.select(&:even?).sum
puts total # 12
