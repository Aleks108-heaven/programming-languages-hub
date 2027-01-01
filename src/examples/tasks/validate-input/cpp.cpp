#include <iostream>
#include <stdexcept>
#include <string>

bool is_working_age(int age) {
    if (age < 0) {
        throw std::invalid_argument("age must be >= 0, got " + std::to_string(age));
    }
    return age >= 18 && age <= 65;
}

int main() {
    std::cout << std::boolalpha << is_working_age(18) << ' ' << is_working_age(66) << '\n'; // true false
}
