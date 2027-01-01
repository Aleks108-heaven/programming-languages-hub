using System;

static class HardCodedSecretsGood
{
    // [show]
    public static string Authorization()
    {
        var key = Environment.GetEnvironmentVariable("API_KEY")
            ?? throw new InvalidOperationException("API_KEY is not set");
        return $"Bearer {key}";
    }
    // [/show]
}
