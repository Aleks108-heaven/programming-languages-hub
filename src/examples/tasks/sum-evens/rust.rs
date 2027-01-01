fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];
    let total: i32 = nums.iter().filter(|&&n| n % 2 == 0).sum();
    println!("{total}"); // 12
}
