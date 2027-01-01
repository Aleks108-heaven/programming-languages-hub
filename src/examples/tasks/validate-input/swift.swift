struct InvalidAge: Error {
    let age: Int
}

func isWorkingAge(_ age: Int) throws -> Bool {
    guard age >= 0 else { throw InvalidAge(age: age) }
    return (18...65).contains(age)
}

print(try isWorkingAge(18), try isWorkingAge(66)) // true false
