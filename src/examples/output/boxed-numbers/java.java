public class Main {
    public static void main(String[] args) {
        // [show]
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        boolean small = a == b;
        boolean big = c == d;
        System.out.println(small + " " + big);
        // [/show]
    }
}
