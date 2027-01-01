import java.sql.Connection
import java.sql.ResultSet

// [show]
fun findUser(db: Connection, name: String): ResultSet =
    db.createStatement().executeQuery("SELECT id, name FROM users WHERE name = '$name'")
// [/show]
