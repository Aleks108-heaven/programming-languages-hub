using System;
using System.Security.Cryptography;

static class ResetCode
{
    record Reset(string Email, string Code, DateTime Expires);

    // [show]
    static Reset NewReset(string email)
    {
        var address = email.Trim().ToLowerInvariant();
        var expires = DateTime.UtcNow.AddMinutes(15);
        var code = Random.Shared.Next(100_000_000).ToString("D8"); // [bug]
        return new Reset(address, code, expires);
    }
    // [/show]
}
