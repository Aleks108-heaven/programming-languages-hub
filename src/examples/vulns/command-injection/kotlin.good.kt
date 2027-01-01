fun countLines(filename: String): Process =
    ProcessBuilder("wc", "-l", "--", filename).start()
