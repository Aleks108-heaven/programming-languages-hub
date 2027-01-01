using System;

static class WeakRandomBad
{
    // [show]
    static string ResetToken() => Random.Shared.NextInt64().ToString("x");
    // [/show]
}
