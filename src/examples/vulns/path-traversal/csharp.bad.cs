using System.IO;

static class PathTraversalBad
{
    // [show]
    const string Uploads = "/srv/uploads";

    static byte[] ReadUpload(string name) =>
        File.ReadAllBytes(Path.Combine(Uploads, name));
    // [/show]
}
