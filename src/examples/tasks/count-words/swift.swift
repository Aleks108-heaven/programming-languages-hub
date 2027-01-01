let words = "the cat and the hat".split(separator: " ")
var counts: [Substring: Int] = [:]
for word in words {
    counts[word, default: 0] += 1
}
for (word, n) in counts.sorted(by: { $0.key < $1.key }) {
    print(word, n)
}
// and 1 / cat 1 / hat 1 / the 2
