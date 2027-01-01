import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking // Linux keeps networking in a separate module
#endif

let apiURL = ProcessInfo.processInfo.environment["API_URL"] ?? "http://localhost:8000"

func getText(_ path: String) async throws -> String {
    guard let url = URL(string: apiURL + path) else { throw URLError(.badURL) }
    let (data, response) = try await URLSession.shared.data(for: URLRequest(url: url, timeoutInterval: 5))
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    return status == 200 ? String(decoding: data, as: UTF8.self) : "status \(status)"
}

print(try await getText("/greeting")) // hello
print(try await getText("/missing")) // status 404
