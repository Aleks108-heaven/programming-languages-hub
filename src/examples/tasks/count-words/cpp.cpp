#include <iostream>
#include <map>
#include <sstream>
#include <string>

int main() {
    std::istringstream text("the cat and the hat");
    std::map<std::string, int> counts; // keeps its keys sorted
    for (std::string word; text >> word;) {
        ++counts[word];
    }
    for (const auto& [word, n] : counts) {
        std::cout << word << ' ' << n << '\n';
    }
    // and 1 / cat 1 / hat 1 / the 2
}
