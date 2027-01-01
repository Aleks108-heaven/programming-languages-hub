#include <fstream>
#include <iostream>

int main() {
    std::ifstream file("config.txt"); // closed automatically at the end of the scope (RAII)
    if (!file) {
        std::cout << "config.txt not found\n"; // a stream reports failure, but not the exact reason
        return 0;
    }
    std::cout << file.rdbuf();
}
