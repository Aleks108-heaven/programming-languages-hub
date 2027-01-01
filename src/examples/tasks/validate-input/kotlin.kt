fun isWorkingAge(age: Int): Boolean {
    require(age >= 0) { "age must be >= 0, got $age" } // throws IllegalArgumentException
    return age in 18..65
}

fun main() {
    println("${isWorkingAge(18)} ${isWorkingAge(66)}") // true false
}
