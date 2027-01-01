import java.io.IOException;

class CommandInjectionBad {
    // [show]
    static Process countLines(String filename) throws IOException {
        return new ProcessBuilder("sh", "-c", "wc -l " + filename).start();
    }
    // [/show]
}
