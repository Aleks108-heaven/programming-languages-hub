using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Threading.Tasks;

static class SsrfGood
{
    // [show]
    static readonly HashSet<string> AllowedHosts = ["images.example.com"];
    static readonly HttpClient Http = new(new HttpClientHandler { AllowAutoRedirect = false })
    {
        Timeout = TimeSpan.FromSeconds(5),
    };

    static Task<byte[]> FetchAvatar(string input)
    {
        var url = new Uri(input);
        if (url.Scheme != Uri.UriSchemeHttps || !AllowedHosts.Contains(url.Host))
            throw new ArgumentException("host not allowed");
        return Http.GetByteArrayAsync(url);
    }
    // [/show]
}
