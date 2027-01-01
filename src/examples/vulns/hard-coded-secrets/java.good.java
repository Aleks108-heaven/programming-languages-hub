class HardCodedSecretsGood {
    // [show]
    static String authorization() {
        String key = System.getenv("API_KEY");
        if (key == null) {
            throw new IllegalStateException("API_KEY is not set");
        }
        return "Bearer " + key;
    }
    // [/show]
}
