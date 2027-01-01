try
{
    Console.WriteLine(File.ReadAllText("config.txt"));
}
catch (FileNotFoundException)
{
    Console.WriteLine("config.txt not found");
}
