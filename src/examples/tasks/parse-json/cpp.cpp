#include <iostream>
#include <nlohmann/json.hpp> // library: JSON for Modern C++
#include <string>

std::string summary(const std::string& text) {
    try {
        const auto user = nlohmann::json::parse(text);
        std::string tags;
        for (const auto& tag : user.at("tags")) {
            tags += (tags.empty() ? "" : ", ") + tag.get<std::string>();
        }
        return user.at("name").get<std::string>() + " " +
               std::to_string(user.at("age").get<int>()) + " " + tags;
    } catch (const nlohmann::json::parse_error&) {
        return "not valid JSON";
    }
}

int main() {
    std::cout << summary(R"({"name": "Ann", "age": 30, "tags": ["qa", "go"]})") << '\n'; // Ann 30 qa, go
    std::cout << summary("{oops") << '\n'; // not valid JSON
}
