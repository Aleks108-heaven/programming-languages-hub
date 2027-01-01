import java.sql.*;

class AccessControlGood {
    record User(long id) {}

    // [show]
    static ResultSet getOrder(Connection db, long orderId, User currentUser) throws SQLException {
        var query = db.prepareStatement(
            "SELECT id, total FROM orders WHERE id = ? AND owner_id = ?");
        query.setLong(1, orderId);
        query.setLong(2, currentUser.id()); // from the session, not the request
        return query.executeQuery();
    }
    // [/show]
}
