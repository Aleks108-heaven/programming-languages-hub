int[] nums = [1, 2, 3, 4, 5, 6];
var total = nums.Where(n => n % 2 == 0).Sum();
Console.WriteLine(total); // 12
