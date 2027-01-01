import java.util.Map;
import java.util.Optional;

public class Main {
    static final Map<String, String> EMAILS = Map.of("ann", "ann@example.com");

    static Optional<String> emailDomain(String user) {
        return Optional.ofNullable(EMAILS.get(user)).map(email -> email.split("@")[1]);
    }

    public static void main(String[] args) {
        System.out.println(emailDomain("ann").orElse("no email")); // example.com
        System.out.println(emailDomain("bob").orElse("no email")); // no email
    }
}
