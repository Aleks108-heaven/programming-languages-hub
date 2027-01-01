// Run: mvn test (library: JUnit)
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class AgeTest {
    static boolean isWorkingAge(int age) {
        if (age < 0) {
            throw new IllegalArgumentException("age must be >= 0, got " + age);
        }
        return age >= 18 && age <= 65;
    }

    @ParameterizedTest
    @CsvSource({"17, false", "18, true", "65, true", "66, false"})
    void checksTheBoundaries(int age, boolean expected) {
        assertEquals(expected, isWorkingAge(age));
    }

    @Test
    void refusesNegativeAge() {
        assertThrows(IllegalArgumentException.class, () -> isWorkingAge(-1));
    }
}
