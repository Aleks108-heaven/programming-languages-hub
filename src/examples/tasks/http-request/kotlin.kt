import java.net.URI
import java.net.http.HttpClient // the client that comes with Java
import java.net.http.HttpRequest
import java.net.http.HttpResponse.BodyHandlers
import java.time.Duration

val apiUrl: String = System.getenv("API_URL") ?: "http://localhost:8000"
val client: HttpClient = HttpClient.newHttpClient()

fun getText(path: String): String {
    val request = HttpRequest.newBuilder(URI.create(apiUrl + path))
        .timeout(Duration.ofSeconds(5)).build()
    val response = client.send(request, BodyHandlers.ofString())
    return if (response.statusCode() == 200) response.body() else "status ${response.statusCode()}"
}

fun main() {
    println(getText("/greeting")) // hello
    println(getText("/missing")) // status 404
}
