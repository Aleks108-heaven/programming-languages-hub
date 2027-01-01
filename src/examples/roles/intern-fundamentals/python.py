# Count how often each word appears, ignoring case
def word_counts(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts

print(word_counts("the cat and the hat"))
# {'the': 2, 'cat': 1, 'and': 1, 'hat': 1}
