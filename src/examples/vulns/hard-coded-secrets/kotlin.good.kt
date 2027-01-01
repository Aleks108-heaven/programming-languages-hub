fun authorization(): String {
    val key = System.getenv("API_KEY") ?: error("API_KEY is not set")
    return "Bearer $key"
}
