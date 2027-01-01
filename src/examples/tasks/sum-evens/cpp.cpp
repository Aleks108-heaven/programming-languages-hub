#include <iostream>
#include <vector>

int main() {
    const std::vector<int> nums{1, 2, 3, 4, 5, 6};
    int total = 0;
    for (int n : nums) {
        if (n % 2 == 0) total += n;
    }
    std::cout << total << '\n'; // 12
}
