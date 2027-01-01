import java.security.SecureRandom;
import java.util.HexFormat;

class WeakRandomGood {
    // [show]
    static final SecureRandom RANDOM = new SecureRandom();

    static String resetToken() {
        byte[] bytes = new byte[32]; // 256 bits
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
    // [/show]
}
