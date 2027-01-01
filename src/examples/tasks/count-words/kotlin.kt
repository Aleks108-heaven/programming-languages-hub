fun main() {
    val counts = "the cat and the hat".split(" ")
        .groupingBy { it }
        .eachCount()
        .toSortedMap()
    counts.forEach { (word, n) -> println("$word $n") }
    // and 1 / cat 1 / hat 1 / the 2
}
