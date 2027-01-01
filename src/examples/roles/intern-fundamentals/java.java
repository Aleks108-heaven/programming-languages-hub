import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    // Count how often each word appears, ignoring case
    static Map<String, Integer> wordCounts(String text) {
        Map<String, Integer> counts = new LinkedHashMap<>(); // keeps insertion order
        for (String word : text.toLowerCase().split("\\s+")) {
            counts.merge(word, 1, Integer::sum);
        }
        return counts;
    }

    public static void main(String[] args) {
        System.out.println(wordCounts("the cat and the hat"));
        // {the=2, cat=1, and=1, hat=1}
    }
}
