from collections import Counter

text = "the cat and the hat"
counts = Counter(text.split())
for word, n in sorted(counts.items()):
    print(word, n)
# and 1 / cat 1 / hat 1 / the 2
