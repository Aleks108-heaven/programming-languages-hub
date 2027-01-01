using System.Security.Cryptography;

static class WeakRandomGood
{
    // [show]
    static string ResetToken() => RandomNumberGenerator.GetHexString(64); // 256 bits
    // [/show]
}
