use std::collections::BTreeMap;

fn main() {
    let mut counts: BTreeMap<&str, u32> = BTreeMap::new(); // keeps its keys sorted
    for word in "the cat and the hat".split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    for (word, n) in &counts {
        println!("{word} {n}");
    }
    // and 1 / cat 1 / hat 1 / the 2
}
