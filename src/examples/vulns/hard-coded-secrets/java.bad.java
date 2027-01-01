class HardCodedSecretsBad {
    // [show]
    static final String API_KEY = "example-key-in-the-code";

    static String authorization() {
        return "Bearer " + API_KEY; // the text stays readable in the .class file
    }
    // [/show]
}
