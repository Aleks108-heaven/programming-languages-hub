#include <cstdlib>
#include <httplib.h> // library: cpp-httplib
#include <iostream>
#include <string>

std::string get_text(httplib::Client& client, const std::string& path) {
    const auto response = client.Get(path);
    if (!response) return "no answer: " + httplib::to_string(response.error());
    if (response->status != 200) return "status " + std::to_string(response->status);
    return response->body;
}

int main() {
    const char* url = std::getenv("API_URL");
    httplib::Client client(url ? url : "http://localhost:8000");
    client.set_connection_timeout(5);
    client.set_read_timeout(5);
    std::cout << get_text(client, "/greeting") << '\n'; // hello
    std::cout << get_text(client, "/missing") << '\n'; // status 404
}
