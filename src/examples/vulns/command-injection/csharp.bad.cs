using System.Diagnostics;

static class CommandInjectionBad
{
    // [show]
    static Process? CountLines(string filename) =>
        Process.Start("sh", $"-c \"wc -l {filename}\"");
    // [/show]
}
