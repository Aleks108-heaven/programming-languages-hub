import static java.nio.charset.StandardCharsets.UTF_8;

import java.security.MessageDigest;
import java.util.Map;

class CsrfGood {
    // [show]
    static void changeEmail(Map<String, String> session, Map<String, String> form,
                            Map<String, String> emails) {
        // the token was created at login and put into our own form
        byte[] expected = session.get("csrfToken").getBytes(UTF_8);
        byte[] received = form.getOrDefault("csrfToken", "").getBytes(UTF_8);
        if (!MessageDigest.isEqual(expected, received)) {
            throw new SecurityException("request from another site");
        }
        emails.put(session.get("userId"), form.get("email"));
    }
    // [/show]
}
