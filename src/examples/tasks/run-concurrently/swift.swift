func fetch(_ name: String) async throws -> String {
    try await Task.sleep(for: .seconds(1)) // stands in for a network call
    return "\(name) done"
}

async let users = fetch("users")
async let orders = fetch("orders")
print(try await users, try await orders, separator: ", ") // ~1 s total
