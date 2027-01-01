#include <iostream>
#include <map>
#include <optional>
#include <string>

const std::map<std::string, std::string> emails{{"ann", "ann@example.com"}};

std::optional<std::string> email_domain(const std::string& user) {
    const auto it = emails.find(user);
    if (it == emails.end()) return std::nullopt;
    return it->second.substr(it->second.find('@') + 1);
}

int main() {
    std::cout << email_domain("ann").value_or("no email") << '\n'; // example.com
    std::cout << email_domain("bob").value_or("no email") << '\n'; // no email
}
