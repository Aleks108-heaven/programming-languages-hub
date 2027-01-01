import Foundation

struct User: Decodable {
    let name: String
    let age: Int
    let tags: [String]
}

func summary(_ text: String) -> String {
    do {
        let user = try JSONDecoder().decode(User.self, from: Data(text.utf8))
        return "\(user.name) \(user.age) \(user.tags.joined(separator: ", "))"
    } catch {
        return "not valid JSON"
    }
}

print(summary(#"{"name": "Ann", "age": 30, "tags": ["qa", "go"]}"#)) // Ann 30 qa, go
print(summary("{oops")) // not valid JSON
