import java.sql.Connection
import java.sql.ResultSet

// [show]
fun findUser(db: Connection, name: String): ResultSet {
    val query = db.prepareStatement("SELECT id, name FROM users WHERE name = ?")
    query.setString(1, name)
    return query.executeQuery()
}
// [/show]
