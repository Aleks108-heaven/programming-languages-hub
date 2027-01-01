class XssGood {
    /** Stand-in for org.owasp.encoder.Encode, so that this file compiles on its own. */
    static class Encode {
        static String forHtml(String s) {
            return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&#34;").replace("'", "&#39;");
        }
    }

    // [show]
    // Encode comes from the OWASP Java Encoder library (org.owasp.encoder)
    static String commentHtml(String text) {
        return "<p>" + Encode.forHtml(text) + "</p>";
    }
    // [/show]
}
