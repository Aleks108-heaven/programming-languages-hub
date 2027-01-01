static async void SaveAsync()               // async void: the caller can neither await it nor catch its exception
{
    await Task.Delay(10);
    throw new InvalidOperationException("save failed");
}

try { SaveAsync(); }
catch (Exception) { Console.WriteLine("never printed"); }   // the exception escapes: unhandled, the process crashes
