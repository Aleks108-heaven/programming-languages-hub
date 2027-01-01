fun countLines(filename: String): Process =
    ProcessBuilder("sh", "-c", "wc -l $filename").start()
