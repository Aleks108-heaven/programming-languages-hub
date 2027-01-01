#include <iostream>
#include <vector>

int main() {
    // [show]
    std::vector<int> orders;
    bool many = orders.size() - 1 > 0;
    std::cout << (many ? "many" : "none");
    // [/show]
}
