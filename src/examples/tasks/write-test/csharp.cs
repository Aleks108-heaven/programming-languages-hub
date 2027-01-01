// Run: dotnet test (library: xUnit)
using Xunit;

public class AgeTests
{
    static bool IsWorkingAge(int age)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(age);
        return age is >= 18 and <= 65;
    }

    [Theory]
    [InlineData(17, false)]
    [InlineData(18, true)]
    [InlineData(65, true)]
    [InlineData(66, false)]
    public void ChecksTheBoundaries(int age, bool expected) =>
        Assert.Equal(expected, IsWorkingAge(age));

    [Fact]
    public void RefusesNegativeAge() =>
        Assert.Throws<ArgumentOutOfRangeException>(() => IsWorkingAge(-1));
}
