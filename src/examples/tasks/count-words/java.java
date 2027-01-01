import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> counts = new TreeMap<>(); // keeps its keys sorted
        for (String word : "the cat and the hat".split(" ")) {
            counts.merge(word, 1, Integer::sum);
        }
        counts.forEach((word, n) -> System.out.println(word + " " + n));
        // and 1 / cat 1 / hat 1 / the 2
    }
}
