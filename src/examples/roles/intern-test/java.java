import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PricingTest {
    @ParameterizedTest
    @CsvSource({"17, 0", "18, 10", "65, 10", "66, 20"}) // both sides of each boundary
    void discountByAge(int age, int expected) {
        assertEquals(expected, Pricing.discount(age));
    }

    @Test
    void negativeAgeIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> Pricing.discount(-1));
    }
}
