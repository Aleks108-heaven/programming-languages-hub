import java.util.Map;

class CsrfBad {
    // [show]
    static void changeEmail(Map<String, String> session, Map<String, String> form,
                            Map<String, String> emails) {
        // the browser sends the session cookie by itself
        emails.put(session.get("userId"), form.get("email"));
    }
    // [/show]
}
