#nullable enable
var emails = new Dictionary<string, string> { ["ann"] = "ann@example.com" };

string? EmailDomain(string user) =>
    emails.GetValueOrDefault(user)?.Split('@')[1]; // ?. stops at null

Console.WriteLine(EmailDomain("ann") ?? "no email"); // example.com
Console.WriteLine(EmailDomain("bob") ?? "no email"); // no email
