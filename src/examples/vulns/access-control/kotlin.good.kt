import java.sql.Connection
import java.sql.ResultSet

data class User(val id: Long)

// [show]
fun getOrder(db: Connection, orderId: Long, currentUser: User): ResultSet {
    val query = db.prepareStatement(
        "SELECT id, total FROM orders WHERE id = ? AND owner_id = ?")
    query.setLong(1, orderId)
    query.setLong(2, currentUser.id) // from the session, not the request
    return query.executeQuery()
}
// [/show]
