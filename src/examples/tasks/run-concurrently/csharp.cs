static async Task<string> FetchAsync(string name)
{
    await Task.Delay(1000); // stands in for a network call
    return $"{name} done";
}

var results = await Task.WhenAll(FetchAsync("users"), FetchAsync("orders"));
Console.WriteLine(string.Join(", ", results)); // ~1 s total
