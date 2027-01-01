import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.Set;

class SsrfGood {
    // [show]
    static final Set<String> ALLOWED_HOSTS = Set.of("images.example.com");
    static final HttpClient HTTP = HttpClient.newBuilder()
        .followRedirects(HttpClient.Redirect.NEVER).build();

    static InputStream fetchAvatar(String input) throws IOException, InterruptedException {
        URI url = URI.create(input);
        if (!"https".equals(url.getScheme()) || url.getHost() == null
                || !ALLOWED_HOSTS.contains(url.getHost())) {
            throw new IllegalArgumentException("host not allowed");
        }
        var request = HttpRequest.newBuilder(url).timeout(Duration.ofSeconds(5)).build();
        return HTTP.send(request, HttpResponse.BodyHandlers.ofInputStream()).body();
    }
    // [/show]
}
