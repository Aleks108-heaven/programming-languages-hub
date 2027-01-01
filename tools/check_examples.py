"""Run or compile every code example in src/examples, so the page never shows code that doesn't work.

    python tools/check_examples.py                       # everything this machine has a toolchain for
    python tools/check_examples.py --lang go,rust        # some languages only
    python tools/check_examples.py --compile-only        # build the task programs without running them
    python tools/check_examples.py --remote --lang swift # run on godbolt.org instead (sends the example code there)
    python tools/check_examples.py --require-all         # a missing toolchain is a failure (used in CI)

Task programs (src/examples/tasks) are run and their output is compared with expected.json.
So are the programs of the "what does this code print?" quiz (src/examples/output), with the answer marked as right.
The write-test programs are test files: their tests must pass, and must fail once the code they test has a bug.
The http-request programs talk to a small server that this script starts. Examples that use a library need HUB_LIBS,
a folder filled by tools/fetch_libs.py; without it they are skipped.
Vulnerability pairs (src/examples/vulns) are compiled or parsed; tests/test_vulns.py checks what some of them do.
The "find the vulnerable line" tasks (src/examples/findbug) are compiled as they are and with each possible fix.
"""
import argparse
import html
import http.server
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EX = ROOT / "src" / "examples"
EXT = {"python": "py", "typescript": "ts", "javascript": "js", "java": "java", "kotlin": "kt", "csharp": "cs", "go": "go",
       "rust": "rs", "cpp": "cpp", "swift": "swift", "php": "php", "ruby": "rb"}
# godbolt.org compiler ids and flags; PHP is not offered there
REMOTE = {"csharp": ("dotnet100csharpcoreclr", ""), "go": ("gl1260", ""), "rust": ("r1990", "--edition 2024"),
          "cpp": ("g162", "-std=c++20 -Wall -Wextra -Werror -pthread"), "swift": ("swift644", ""), "ruby": ("ruby4010", ""),
          "kotlin": ("kotlinc2500", "")}
MISSING = "no toolchain"


def tool(*names):
    """First tool found: an environment variable such as HUB_KOTLINC wins over PATH."""
    for n in names:
        found = os.environ.get("HUB_" + n.upper().replace("+", "X")) or shutil.which(n)
        if found:
            return found
    return None


LIBS = Path(os.environ["HUB_LIBS"]) if os.environ.get("HUB_LIBS") else None   # filled by tools/fetch_libs.py
API = {}   # API_URL of the small server below, for the http-request examples


class Api(http.server.BaseHTTPRequestHandler):
    """Says hello at /greeting and answers 404 everywhere else."""
    def do_GET(self):
        found = self.path == "/greeting"
        body = b"hello" if found else b"not here"
        self.send_response(200 if found else 404)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def run(cmd, cwd, timeout=100):
    # Xdebug, when installed, adds the file and line to what PHP's var_dump prints
    env = {**os.environ, "DOTNET_CLI_TELEMETRY_OPTOUT": "1", "DOTNET_NOLOGO": "1", "PYTHONUTF8": "1",
           "XDEBUG_MODE": "off", **API}
    p = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                       timeout=timeout, env=env, stdin=subprocess.DEVNULL)
    return p.returncode, p.stdout, p.stderr


def ok_or_raise(result):
    code, out, err = result
    if code:
        raise RuntimeError((err or out).strip()[-1500:] or f"exit code {code}")
    return out


def task_steps(lang, src, tmp):
    """(build commands, run command) for one task program; None when the toolchain is missing."""
    exe = tmp / ("app.exe" if os.name == "nt" else "app")
    code = src.read_text(encoding="utf-8")
    jars = [LIBS / f"{x}.jar" for x in ("jackson-databind", "jackson-core", "jackson-annotations", "kotlinx-serialization-core", "kotlinx-serialization-json")] if LIBS else []
    if lang == "python":
        return [], [sys.executable, src]
    if lang in ("javascript", "typescript"):
        return tool("node") and ([], [tool("node"), src])
    if lang == "java":
        main = tmp / "Main.java"
        shutil.copy(src, main)
        if "tools.jackson" in code and not LIBS:
            return None
        cp = os.pathsep.join(map(str, [tmp, *jars]))
        return tool("javac") and ([[tool("javac"), "-Xlint:all", "-cp", cp, "-d", tmp, main]], [tool("java"), "-cp", cp, "Main"])
    if lang == "kotlin":
        jar = tmp / "app.jar"
        lib = os.environ.get("HUB_COROUTINES", "")   # kotlinx-coroutines-core-jvm.jar, needed by one example
        serialization = "kotlinx.serialization" in code
        if "kotlinx.coroutines" in code and not lib or serialization and not (lib and LIBS):
            return None
        cp = ["-cp", os.pathsep.join(map(str, filter(None, [lib, *jars])))] if lib or jars else []
        if serialization:   # the compiler plugin lies next to the coroutine library
            cp.append(f"-Xplugin={Path(lib).parent / 'kotlinx-serialization-compiler-plugin.jar'}")
        return tool("kotlinc") and tool("java") and (
            [[tool("kotlinc"), src, *cp, "-include-runtime", "-d", jar]],
            [tool("java"), "-cp", os.pathsep.join(map(str, filter(None, [jar, lib, *jars]))), "KotlinKt"])
    if lang == "csharp":
        shutil.copy(src, tmp / "app.cs")
        return tool("dotnet") and ([[tool("dotnet"), "build", tmp / "app.cs"]], [tool("dotnet"), "run", "--no-build", tmp / "app.cs"])
    if lang == "go":
        return tool("go") and ([[tool("go"), "build", "-o", exe, src]], [exe])
    if lang == "rust" and ("serde_json" in code or "ureq" in code):
        if not (LIBS and tool("cargo")):
            return None
        for name in ("Cargo.toml", "Cargo.lock"):
            shutil.copy(ROOT / "tools" / "example-libs" / name, tmp)
        shutil.copy(src, tmp / "main.rs")
        return [[tool("cargo"), "build", "--locked", "--quiet"]], [tmp / "target" / "debug" / exe.name]
    if lang == "rust":
        return tool("rustc") and ([[tool("rustc"), "--edition", "2024", "-D", "warnings", "-o", exe, src]], [exe])
    if lang == "cpp":
        if tool("g++", "clang++"):
            cxx = [tool("g++", "clang++")]
        elif tool("zig"):
            cxx = [tool("zig"), "c++"]
        else:
            return None
        if ("nlohmann/" in code or "httplib.h" in code) and not LIBS:
            return None
        include = ["-isystem", LIBS] if LIBS else []
        sockets = ["-lws2_32"] if os.name == "nt" and "httplib.h" in code else []
        return [[*cxx, *include, "-std=c++20", "-Wall", "-Wextra", "-Werror", "-pthread", "-o", exe, src, *sockets]], [exe]
    if lang == "swift":
        main = tmp / "main.swift"
        shutil.copy(src, main)
        return tool("swiftc") and ([[tool("swiftc"), "-o", exe, main]], [exe])
    if lang in ("php", "ruby"):
        return tool(lang) and ([], [tool(lang), src])
    return None


def test_steps(lang, code, tmp):
    """Like task_steps, for a file of tests in the language's own test framework."""
    exe = tmp / ("tests.exe" if os.name == "nt" else "tests")
    junit = LIBS and LIBS / "junit.jar"

    def save(name, text=code):
        path = tmp / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        return path

    if lang == "python":
        return importlib.util.find_spec("pytest") and ([], [sys.executable, "-m", "pytest", "-q", save("test_age.py")])
    if lang == "typescript":
        return tool("node") and ([], [tool("node"), "--test", save("age.test.ts")])
    if lang in ("java", "kotlin"):
        # the compiler brings kotlin.test and its JUnit adapter along, in the folder that has the coroutine library
        kotlin = Path(os.environ.get("HUB_COROUTINES", "")).parent
        libs = [junit] if lang == "java" else [junit, *(kotlin / f"{x}.jar" for x in ("kotlin-stdlib", "kotlin-test", "kotlin-test-junit5"))]
        compiler = tool("javac" if lang == "java" else "kotlinc")
        if not (LIBS and compiler and tool("java")) or lang == "kotlin" and not os.environ.get("HUB_COROUTINES"):
            return None
        source = save("AgeTest.java" if lang == "java" else "AgeTest.kt")
        return [[compiler, "-cp", os.pathsep.join(map(str, libs)), "-d", tmp / "out", source]], [
            tool("java"), "-cp", os.pathsep.join(map(str, libs)), "org.junit.platform.console.ConsoleLauncher", "execute",
            "--class-path", tmp / "out", "--scan-class-path", "--fail-if-no-tests", "--disable-banner"]
    if lang == "csharp":
        if not tool("dotnet"):
            return None
        save("AgeTests.cs")
        version = ok_or_raise(run([tool("dotnet"), "--version"], tmp)).split(".")[0]
        save("tests.csproj", f"""<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><TargetFramework>net{version}.0</TargetFramework><OutputType>Exe</OutputType>
    <Nullable>enable</Nullable><ImplicitUsings>enable</ImplicitUsings></PropertyGroup>
  <ItemGroup><PackageReference Include="xunit.v3" Version="[4.0.4]" /></ItemGroup>
</Project>""")
        return [[tool("dotnet"), "build"]], [tool("dotnet"), "run", "--no-build"]
    if lang == "go":
        save("age_test.go")
        save("go.mod", "module age\n\ngo 1.25\n")
        return tool("go") and ([[tool("go"), "vet", "."], [tool("go"), "test", "-c", "-o", exe, "."]], [exe])
    if lang == "rust":
        return tool("rustc") and ([[tool("rustc"), "--edition", "2024", "--test", "-D", "warnings", "-o", exe, save("age.rs")]], [exe])
    if lang == "cpp":
        cxx = [tool("g++", "clang++")] if tool("g++", "clang++") else [tool("zig"), "c++"] if tool("zig") else None
        return cxx and LIBS and ([[*cxx, "-isystem", LIBS, "-std=c++20", "-Wall", "-Wextra", "-Werror", "-o", exe, save("age_test.cpp")]], [exe])
    if lang == "swift":
        save("Tests/AgeTests/AgeTests.swift")
        save("Package.swift", """// swift-tools-version: 6.0
import PackageDescription
let package = Package(name: "Age", targets: [.testTarget(name: "AgeTests")])
""")
        return tool("swift") and ([[tool("swift"), "build", "--build-tests"]], [tool("swift"), "test", "--skip-build"])
    if lang == "php":
        return tool("php") and LIBS and ([], [tool("php"), LIBS / "phpunit.phar", "--do-not-cache-result", save("AgeTest.php")])
    if lang == "ruby":
        return tool("ruby") and ([], [tool("ruby"), save("age_test.rb")])
    return None


def check_tests(path, args):
    """Good tests pass, and notice a mistake: here the first limit becomes 19 instead of 18."""
    if args.remote:
        return MISSING
    code = path.read_text(encoding="utf-8")
    for text, passes in ((code, True), (code.replace("18", "19", 1), False)):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            steps = test_steps(path.stem, text, Path(d))
            if not steps:
                return MISSING
            for cmd in steps[0]:
                ok_or_raise(run(cmd, d, timeout=200))
            if args.compile_only and steps[0]:
                return "compiled"
            result = run(steps[1], d)
            if passes:
                ok_or_raise(result)
            elif result[0] == 0:
                raise RuntimeError("the tests pass although the code has a bug")
    return "tests pass, and notice a bug"


def run_remote(lang, src):
    cid, flags = REMOTE[lang]
    source = src.read_text(encoding="utf-8")
    if lang == "csharp":   # "dotnet run app.cs" adds these by default; the bare compiler does not
        source = "".join(f"using System{n};" for n in ("", ".IO", ".Linq", ".Collections.Generic", ".Threading.Tasks")) + "\n" + source
    body = json.dumps({"source": source, "options": {
        "userArguments": flags, "compilerOptions": {"executorRequest": True}, "filters": {"execute": True}}}).encode()
    req = urllib.request.Request(f"https://godbolt.org/api/compiler/{cid}/compile", data=body,
                                 headers={"Content-Type": "application/json", "Accept": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=90))
    text = lambda part: "\n".join(x["text"] for x in part or [])
    if r.get("code") or not r.get("didExecute"):
        raise RuntimeError(f"[{cid}] " + (text(r.get("stderr")) or text(r.get("buildResult", {}).get("stderr")) or "did not run")[-1500:])
    return text(r["stdout"])


def check_task(path, expected, args):
    if path.parent.name == "write-test":
        return check_tests(path, args)
    lang, want = path.stem, expected[path.parent.name]
    if isinstance(want, dict):
        want = want.get(lang, want["*"])
    if args.remote:
        if lang not in REMOTE or re.search(r"kotlinx\.(coroutines|serialization)|nlohmann/|httplib\.h|serde|ureq|API_URL", path.read_text(encoding="utf-8")):   # no such libraries or network there
            return MISSING
        out = run_remote(lang, path)
    else:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            tmp = Path(d)
            steps = task_steps(lang, path, tmp)
            if not steps:
                return MISSING
            for cmd in steps[0]:
                ok_or_raise(run(cmd, tmp))
            if args.compile_only and steps[0]:
                return "compiled"
            out = ok_or_raise(run(steps[1], tmp))
    got = "\n".join(line.rstrip() for line in out.strip().splitlines())
    if got != want:
        raise RuntimeError(f"expected {want!r}, got {got!r}")
    return "output matches"


def check_vuln(path):
    lang = path.name.split(".")[0]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        tmp = Path(d)
        if path.suffix == ".sh":   # install commands
            if not tool("bash"):
                return MISSING
            ok_or_raise(run([tool("bash"), "-n", path.as_posix()], tmp))
        elif lang == "rust":
            if not tool("rustc"):
                return MISSING
            ok_or_raise(run([tool("rustc"), "--edition", "2024", "--crate-type", "lib", "--crate-name", "pair", "--emit", "metadata", "-D", "warnings", "-o", "a.rmeta", path], tmp))
        elif lang == "python":
            compile(path.read_text(encoding="utf-8"), str(path), "exec")
        elif lang == "javascript":
            shutil.copy(path, tmp / "a.mjs")
            if not tool("node"):
                return MISSING
            ok_or_raise(run([tool("node"), "--check", "a.mjs"], tmp))
        elif lang == "java":
            if not tool("javac"):
                return MISSING
            ok_or_raise(run([tool("javac"), "-d", tmp, path], tmp))
        elif lang == "go":
            if not tool("go"):
                return MISSING
            shutil.copy(path, tmp / "a.go")
            (tmp / "go.mod").write_text("module vulns\n\ngo 1.25\n", encoding="utf-8")
            ok_or_raise(run([tool("go"), "vet", "./..."], tmp))
        elif lang == "php":
            if not tool("php"):
                return MISSING
            ok_or_raise(run([tool("php"), "-l", path], tmp))
        elif lang == "ruby":
            if not tool("ruby"):
                return MISSING
            ok_or_raise(run([tool("ruby"), "-c", path], tmp))
    return "compiles"


def write_bug_variants(out, langs):
    """Write each task with the vulnerable line as it is, and replaced by each fix. Returns the files."""
    files = []
    for task in json.loads((EX / "findbug.json").read_text(encoding="utf-8")):
        source = next((EX / "findbug" / task["id"]).iterdir())
        if source.stem not in langs:   # the YAML task is not a program
            continue
        text = source.read_text(encoding="utf-8")
        line = next(x for x in text.split("\n") if x.endswith("[bug]"))
        for i, fix in enumerate([None, *task["fixes"]]):
            path = out / f"{task['id']}-{i}" / source.name
            path.parent.mkdir()
            new = text if fix is None else text.replace(line, line[:len(line) - len(line.lstrip())] + fix)
            path.write_text(new.replace("static class ", f"static class V{i}"), encoding="utf-8")   # all C# files share one project
            files.append(path)
    return files


def check_kotlin_vulns(paths):
    """All Kotlin pairs in one run, each in its own package: starting the compiler for every file would be slow."""
    if not tool("kotlinc"):
        return MISSING
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        tmp = Path(d)
        for p in paths:
            name = re.sub(r"\W", "_", f"{p.parent.name}_{p.stem}")
            (tmp / f"{name}.kt").write_text(f"package {name}\n\n" + p.read_text(encoding="utf-8"), encoding="utf-8")
        ok_or_raise(run([tool("kotlinc"), *sorted(tmp.glob("*.kt")), "-d", tmp / "out"], tmp))
    return f"compiles ({len(paths)} files)"


def check_csharp_vulns(paths):
    """One project for all C# pairs: starting a build per file would be slow."""
    if not tool("dotnet"):
        return MISSING
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        tmp = Path(d)
        for p in paths:
            shutil.copy(p, tmp / f"{p.parent.name}-{p.name}")
        version = ok_or_raise(run([tool("dotnet"), "--version"], tmp)).split(".")[0]
        (tmp / "vulns.csproj").write_text(
            '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net' + version + ".0</TargetFramework>"
            "<OutputType>Library</OutputType><Nullable>enable</Nullable></PropertyGroup></Project>", encoding="utf-8")
        ok_or_raise(run([tool("dotnet"), "build"], tmp))
    return f"compiles ({len(paths)} files)"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lang", help="comma-separated, for example go,rust")
    ap.add_argument("--remote", action="store_true")
    ap.add_argument("--compile-only", action="store_true")
    ap.add_argument("--require-all", action="store_true")
    ap.add_argument("--jobs", type=int, default=4)
    args = ap.parse_args()
    langs = set(args.lang.split(",")) if args.lang else set(EXT)
    expected = json.loads((EX / "expected.json").read_text(encoding="utf-8"))

    jobs = [(f"{p.parent.name}/{p.name}", check_task, (p, expected, args)) for p in sorted((EX / "tasks").glob("*/*")) if p.stem in langs]
    quiz = json.loads((ROOT / "src/content/en/data/quizzes.json").read_text(encoding="utf-8"))["quizzes"]["out"]
    answers = {name: html.unescape(re.sub(r"</?code>", "", options[right])) for _, options, right, _, name in quiz}
    jobs += [(f"output/{p.parent.name}/{p.name}", check_task, (p, answers, args)) for p in sorted((EX / "output").glob("*/*")) if p.stem in langs]
    if not args.remote:
        vulns = [p for p in sorted((EX / "vulns").glob("*/*")) if p.name.split(".")[0] in langs]
        cs = [p for p in vulns if p.suffix == ".cs"]
        jobs += [(f"vulns/{p.parent.name}/{p.name}", check_vuln, (p,)) for p in vulns if p.suffix not in (".cs", ".kt")]
        kt = [p for p in vulns if p.suffix == ".kt"]
        jobs += [("vulns/*/kotlin", check_kotlin_vulns, (kt,))] if kt else []
        jobs += [("vulns/*/csharp", check_csharp_vulns, (cs,))] if cs else []

    variants = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
    if not args.remote:
        bugs = write_bug_variants(Path(variants.name), langs)
        cs = [p for p in bugs if p.suffix == ".cs"]
        jobs += [(f"findbug/{p.parent.name}/{p.name}", check_vuln, (p,)) for p in bugs if p.suffix != ".cs"]
        jobs += [("findbug/*/csharp", check_csharp_vulns, (cs,))] if cs else []

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Api)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    API["API_URL"] = f"http://127.0.0.1:{server.server_port}"

    def one(job):
        name, fn, a = job
        try:
            return name, fn(*a), None
        except Exception as e:  # report every failure, not only the first
            return name, None, str(e) or repr(e)

    failed, skipped = 0, 0
    with ThreadPoolExecutor(args.jobs) as pool:
        for name, good, error in pool.map(one, jobs):
            if error or (good == MISSING and args.require_all):
                failed += 1
                print(f"FAIL {name}: {error or MISSING}")
            elif good == MISSING:
                skipped += 1
            else:
                print(f"ok   {name} - {good}")   # not "x.go: ...", which GitHub's setup-go marks as an error
    print(f"\n{len(jobs)} checked, {failed} failed, {skipped} skipped (no toolchain)")
    return 1 if failed or not jobs else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
