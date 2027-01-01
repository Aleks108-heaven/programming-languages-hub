// Run: swift test
import Testing

struct InvalidAge: Error {
    let age: Int
}

func isWorkingAge(_ age: Int) throws -> Bool {
    guard age >= 0 else { throw InvalidAge(age: age) }
    return (18...65).contains(age)
}

@Test(arguments: [(17, false), (18, true), (65, true), (66, false)])
func checksTheBoundaries(age: Int, expected: Bool) throws {
    #expect(try isWorkingAge(age) == expected)
}

@Test func refusesNegativeAge() {
    #expect(throws: InvalidAge.self) { try isWorkingAge(-1) }
}
