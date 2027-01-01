import java.io.IOException;

class CommandInjectionGood {
    // [show]
    static Process countLines(String filename) throws IOException {
        return new ProcessBuilder("wc", "-l", "--", filename).start();
    }
    // [/show]
}
