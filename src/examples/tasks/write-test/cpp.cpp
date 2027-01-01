// Run: build the file and start the program (library: doctest)
#define DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN
#include <doctest/doctest.h>
#include <stdexcept>
#include <string>

bool is_working_age(int age) {
    if (age < 0) {
        throw std::invalid_argument("age must be >= 0, got " + std::to_string(age));
    }
    return age >= 18 && age <= 65;
}

TEST_CASE("checks the boundaries") {
    CHECK_FALSE(is_working_age(17));
    CHECK(is_working_age(18));
    CHECK(is_working_age(65));
    CHECK_FALSE(is_working_age(66));
}

TEST_CASE("refuses a negative age") {
    CHECK_THROWS_AS(is_working_age(-1), std::invalid_argument);
}
