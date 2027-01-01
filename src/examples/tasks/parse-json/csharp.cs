using System.Text.Json;

string Summary(string text)
{
    try
    {
        using var json = JsonDocument.Parse(text);
        var user = json.RootElement;
        var tags = user.GetProperty("tags").EnumerateArray().Select(tag => tag.GetString());
        return $"{user.GetProperty("name").GetString()} {user.GetProperty("age").GetInt32()} {string.Join(", ", tags)}";
    }
    catch (JsonException)
    {
        return "not valid JSON";
    }
}

Console.WriteLine(Summary("""{"name": "Ann", "age": 30, "tags": ["qa", "go"]}""")); // Ann 30 qa, go
Console.WriteLine(Summary("{oops")); // not valid JSON
