import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration

// [show]
val ALLOWED_HOSTS = setOf("images.example.com")
val http: HttpClient = HttpClient.newBuilder()
    .followRedirects(HttpClient.Redirect.NEVER).build()

fun fetchAvatar(input: String): ByteArray {
    val url = URI.create(input)
    require(url.scheme == "https" && url.host in ALLOWED_HOSTS) { "host not allowed" }
    val request = HttpRequest.newBuilder(url).timeout(Duration.ofSeconds(5)).build()
    return http.send(request, HttpResponse.BodyHandlers.ofByteArray()).body()
}
// [/show]
