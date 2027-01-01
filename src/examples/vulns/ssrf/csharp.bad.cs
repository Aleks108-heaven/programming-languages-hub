using System.Net.Http;
using System.Threading.Tasks;

static class SsrfBad
{
    // [show]
    static readonly HttpClient Http = new();

    static Task<byte[]> FetchAvatar(string url) => Http.GetByteArrayAsync(url);
    // [/show]
}
