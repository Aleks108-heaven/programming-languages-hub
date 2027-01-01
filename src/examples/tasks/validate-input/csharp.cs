static bool IsWorkingAge(int age)
{
    ArgumentOutOfRangeException.ThrowIfNegative(age);
    return age is >= 18 and <= 65;
}

Console.WriteLine($"{IsWorkingAge(18)} {IsWorkingAge(66)}"); // True False
