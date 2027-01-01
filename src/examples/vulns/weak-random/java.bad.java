import java.util.Random;

class WeakRandomBad {
    // [show]
    static String resetToken() {
        return Long.toHexString(new Random().nextLong());
    }
    // [/show]
}
