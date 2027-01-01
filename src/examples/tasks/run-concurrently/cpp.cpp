#include <chrono>
#include <future>
#include <iostream>
#include <string>
#include <thread>

std::string fetch(std::string name) {
    std::this_thread::sleep_for(std::chrono::seconds(1)); // stands in for a network call
    return name + " done";
}

int main() {
    auto users = std::async(std::launch::async, fetch, "users");
    auto orders = std::async(std::launch::async, fetch, "orders");
    const auto first = users.get();
    std::cout << first << ", " << orders.get() << '\n'; // ~1 s total
}
