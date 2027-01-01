Thread.currentThread().interrupt();       // simulate a shutdown request
try {
    Thread.sleep(5_000);
} catch (InterruptedException e) {
    // swallowed: nobody learns that this thread was asked to stop
}
System.out.println(Thread.currentThread().isInterrupted());   // false
