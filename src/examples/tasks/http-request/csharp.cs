var apiUrl = Environment.GetEnvironmentVariable("API_URL") ?? "http://localhost:8000";
using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(5) }; // one for the whole program

async Task<string> GetText(string path)
{
    using var response = await client.GetAsync(apiUrl + path);
    return response.IsSuccessStatusCode
        ? await response.Content.ReadAsStringAsync()
        : $"status {(int)response.StatusCode}";
}

Console.WriteLine(await GetText("/greeting")); // hello
Console.WriteLine(await GetText("/missing")); // status 404
