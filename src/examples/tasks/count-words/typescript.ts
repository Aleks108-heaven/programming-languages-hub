const text = "the cat and the hat";
const counts = new Map<string, number>();
for (const word of text.split(" ")) {
  counts.set(word, (counts.get(word) ?? 0) + 1);
}
for (const word of [...counts.keys()].sort()) {
  console.log(word, counts.get(word));
}
// and 1 / cat 1 / hat 1 / the 2
