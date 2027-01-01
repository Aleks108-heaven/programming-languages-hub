/** Stand-in for org.owasp.encoder.Encode, so that this file compiles on its own. */
object Encode {
    fun forHtml(s: String) = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&#34;").replace("'", "&#39;")
}

// [show]
// Encode comes from the OWASP Java Encoder library (org.owasp.encoder)
fun commentHtml(text: String): String = "<p>${Encode.forHtml(text)}</p>"
// [/show]
