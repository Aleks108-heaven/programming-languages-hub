import java.io.InputStream

// [show]
data class Session(val userId: Int)

// Accept a small, known text format and build the object yourself.
// For bigger data use kotlinx.serialization with one fixed type.
fun loadSession(data: InputStream): Session {
    val text = data.readNBytes(20).decodeToString()
    val id = requireNotNull(text.toIntOrNull()) { "bad session" }
    return Session(id)
}
// [/show]
