public class Main {
    static boolean isWorkingAge(int age) {
        if (age < 0) {
            throw new IllegalArgumentException("age must be >= 0, got " + age);
        }
        return age >= 18 && age <= 65;
    }

    public static void main(String[] args) {
        System.out.println(isWorkingAge(18) + " " + isWorkingAge(66)); // true false
    }
}
