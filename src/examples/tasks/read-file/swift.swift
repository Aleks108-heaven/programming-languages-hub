import Foundation

do {
    print(try String(contentsOfFile: "config.txt", encoding: .utf8))
} catch CocoaError.fileReadNoSuchFile {
    print("config.txt not found")
}
