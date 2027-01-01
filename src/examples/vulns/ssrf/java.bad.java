import java.io.*;
import java.net.URI;

class SsrfBad {
    // [show]
    static InputStream fetchAvatar(String url) throws IOException {
        return URI.create(url).toURL().openStream(); // even file:///etc/passwd works
    }
    // [/show]
}
