import java.io.IOException;
import java.nio.file.*;

class PathTraversalBad {
    // [show]
    static final Path UPLOADS = Path.of("/srv/uploads");

    static byte[] readUpload(String name) throws IOException {
        return Files.readAllBytes(UPLOADS.resolve(name));
    }
    // [/show]
}
