import java.sql.*;

class AccessControlBad {
    record User(long id) {}

    // [show]
    static ResultSet getOrder(Connection db, long orderId, User currentUser) throws SQLException {
        var query = db.prepareStatement("SELECT id, total FROM orders WHERE id = ?");
        query.setLong(1, orderId);
        return query.executeQuery();
    }
    // [/show]
}
