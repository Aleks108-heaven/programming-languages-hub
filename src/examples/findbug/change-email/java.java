import java.sql.*;
import java.util.Map;

class ChangeEmail {
    record User(long id) {}

    // [show]
    static void changeEmail(Connection db, User user, Map<String, String> form) throws SQLException {
        if (user == null) throw new SecurityException("sign in first");
        String email = form.get("email").strip();
        if (!email.contains("@")) throw new IllegalArgumentException("not an email");
        long id = Long.parseLong(form.get("userId")); // [bug]
        try (var query = db.prepareStatement("UPDATE users SET email = ? WHERE id = ?")) {
            query.setString(1, email);
            query.setLong(2, id);
            query.executeUpdate();
        }
    }
    // [/show]
}
