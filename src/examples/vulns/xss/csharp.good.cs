using System.Text.Encodings.Web;

static class XssGood
{
    // [show]
    static string CommentHtml(string text) =>
        $"<p>{HtmlEncoder.Default.Encode(text)}</p>"; // Razor does this for you: @text
    // [/show]
}
