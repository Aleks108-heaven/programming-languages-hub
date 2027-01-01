var counts = "the cat and the hat".Split(' ')
    .CountBy(word => word)
    .OrderBy(pair => pair.Key, StringComparer.Ordinal);

foreach (var (word, n) in counts)
{
    Console.WriteLine($"{word} {n}");
}
// and 1 / cat 1 / hat 1 / the 2
