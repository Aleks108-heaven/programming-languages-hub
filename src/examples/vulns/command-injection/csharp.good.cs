using System.Diagnostics;

static class CommandInjectionGood
{
    // [show]
    static Process? CountLines(string filename) =>
        Process.Start("wc", ["-l", "--", filename]); // each item is one argument
    // [/show]
}
