import java.util.List;
import tools.jackson.core.JacksonException; // library: Jackson 3
import tools.jackson.databind.json.JsonMapper;

public class Main {
    record User(String name, int age, List<String> tags) {}

    static final JsonMapper JSON = new JsonMapper();

    static String summary(String text) {
        try {
            User user = JSON.readValue(text, User.class);
            return user.name() + " " + user.age() + " " + String.join(", ", user.tags());
        } catch (JacksonException e) {
            return "not valid JSON";
        }
    }

    public static void main(String[] args) {
        System.out.println(summary("""
            {"name": "Ann", "age": 30, "tags": ["qa", "go"]}""")); // Ann 30 qa, go
        System.out.println(summary("{oops")); // not valid JSON
    }
}
