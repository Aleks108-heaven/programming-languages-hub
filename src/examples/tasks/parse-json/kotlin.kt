import kotlinx.serialization.Serializable // library: kotlinx.serialization
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

@Serializable
data class User(val name: String, val age: Int, val tags: List<String>)

fun summary(text: String): String = try {
    val user = Json.decodeFromString<User>(text)
    "${user.name} ${user.age} ${user.tags.joinToString()}"
} catch (e: SerializationException) {
    "not valid JSON"
}

fun main() {
    println(summary("""{"name": "Ann", "age": 30, "tags": ["qa", "go"]}""")) // Ann 30 qa, go
    println(summary("{oops")) // not valid JSON
}
