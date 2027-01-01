// Count how often each word appears, ignoring case
function wordCounts(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of text.toLowerCase().split(/\s+/)) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

console.log(wordCounts("the cat and the hat"));
// Map(4) { 'the' => 2, 'cat' => 1, 'and' => 1, 'hat' => 1 }
