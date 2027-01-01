Thread.currentThread().interrupt();       // simulate a shutdown request
try {
    Thread.sleep(5_000);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();   // restore the flag so callers can react
    return;                               // inside a void method
}
