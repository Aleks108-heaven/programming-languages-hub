using System;

static class HardCodedSecretsBad
{
    // [show]
    private const string ApiKey = "example-key-in-the-code";

    public static string Authorization() => $"Bearer {ApiKey}";
    // [/show]
}
