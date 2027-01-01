static async Task SaveAsync()               // returns a Task the caller can await
{
    await Task.Delay(10);
    throw new InvalidOperationException("save failed");
}

try { await SaveAsync(); }
catch (InvalidOperationException e) { Console.WriteLine($"caught: {e.Message}"); }
