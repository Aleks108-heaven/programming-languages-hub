import java.sql.*;

class SqlInjectionGood {
    // [show]
    static ResultSet findUser(Connection db, String name) throws SQLException {
        PreparedStatement query = db.prepareStatement(
            "SELECT id, name FROM users WHERE name = ?");
        query.setString(1, name);
        return query.executeQuery();
    }
    // [/show]
}
