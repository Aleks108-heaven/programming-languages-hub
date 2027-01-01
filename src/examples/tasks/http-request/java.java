import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;

public class Main {
    static final String API_URL = System.getenv().getOrDefault("API_URL", "http://localhost:8000");
    static final HttpClient CLIENT = HttpClient.newHttpClient();

    static String getText(String path) throws IOException, InterruptedException {
        var request = HttpRequest.newBuilder(URI.create(API_URL + path))
            .timeout(Duration.ofSeconds(5)).build();
        var response = CLIENT.send(request, BodyHandlers.ofString());
        return response.statusCode() == 200 ? response.body() : "status " + response.statusCode();
    }

    public static void main(String[] args) throws Exception {
        System.out.println(getText("/greeting")); // hello
        System.out.println(getText("/missing")); // status 404
    }
}
