fun main() {
    val nums = listOf(1, 2, 3, 4, 5, 6)
    val total = nums.filter { it % 2 == 0 }.sum()
    println(total) // 12
}
