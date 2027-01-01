// Run: gradle test (library: kotlin.test)
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

fun isWorkingAge(age: Int): Boolean {
    require(age >= 0) { "age must be >= 0, got $age" }
    return age in 18..65
}

class AgeTest {
    @Test
    fun `checks the boundaries`() {
        for ((age, expected) in mapOf(17 to false, 18 to true, 65 to true, 66 to false)) {
            assertEquals(expected, isWorkingAge(age), "age $age")
        }
    }

    @Test
    fun `refuses a negative age`() {
        assertFailsWith<IllegalArgumentException> { isWorkingAge(-1) }
    }
}
