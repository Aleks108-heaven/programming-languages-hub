import java.sql.*;

class SqlInjectionBad {
    // [show]
    static ResultSet findUser(Connection db, String name) throws SQLException {
        String query = "SELECT id, name FROM users WHERE name = '" + name + "'";
        return db.createStatement().executeQuery(query);
    }
    // [/show]
}
