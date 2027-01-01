import java.util.*;

class Emails {
    record User(String email, boolean active) {}

    // Translated line by line from another language: works, but not idiomatic
    static List<String> loop(List<User> users) {
        List<String> result = new ArrayList<>();
        for (int i = 0; i < users.size(); i++) {
            if (users.get(i).active() == true) {
                result.add(users.get(i).email().toLowerCase(Locale.ROOT));
            }
        }
        return result;
    }

    // Idiomatic modern Java: a stream
    static List<String> stream(List<User> users) {
        return users.stream().filter(User::active)
            .map(u -> u.email().toLowerCase(Locale.ROOT)).toList();
    }
}
