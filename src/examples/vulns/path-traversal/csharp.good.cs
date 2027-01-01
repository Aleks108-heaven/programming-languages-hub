using System;
using System.IO;

static class PathTraversalGood
{
    // [show]
    static readonly string Uploads =
        Path.GetFullPath("/srv/uploads") + Path.DirectorySeparatorChar;

    static byte[] ReadUpload(string name)
    {
        // resolves ".." but not symlinks: don't let users create links here
        var file = Path.GetFullPath(Path.Combine(Uploads, name));
        if (!file.StartsWith(Uploads, StringComparison.Ordinal))
            throw new UnauthorizedAccessException("outside the uploads folder");
        return File.ReadAllBytes(file);
    }
    // [/show]
}
