using System.IO;
using System.Text.Json;

static class DeserializationGood
{
    // [show]
    record Session(int UserId);

    static Session LoadSession(Stream data) =>
        JsonSerializer.Deserialize<Session>(data) // you pick the type, not the sender
            ?? throw new JsonException("empty session");
    // [/show]
}
