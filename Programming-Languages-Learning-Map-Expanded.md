# Programming Languages & the Developer Learning Map

*A practical guide for Internship → Junior → Mid-Level programmers — Expanded Edition (January 2027)*

**Purpose:** explain what programming languages are, how source code becomes executable behavior, which languages and ecosystems matter in modern software development, and what developers should know at internship, junior, and mid-level stages. The guide emphasizes transferable fundamentals rather than memorizing one language. This expanded edition adds: language popularity in 2026, a deeper comparison of type systems and memory models, guidance for AI-assisted development, expanded language profiles, a richer reference map, and (January 2027) a vulnerability reference, concurrency models, a comparison of twelve languages and a glossary.

---

## 1. What is a programming language?

A programming language is a formal system for expressing algorithms, data manipulation, rules, and interactions with computers. Source code is written according to the language's syntax and semantics. A compiler, interpreter, virtual machine, runtime, or a combination of these executes or translates that code into operations the computer can perform.

A useful mental model is: human intent → source code → parser/compiler/runtime → machine instructions and libraries → operating system/hardware → observable behavior.

**Why it matters for your career:** languages are the most visible skill on a CV, but employers actually hire for the fundamentals a language *carries* — problem decomposition, debugging discipline, testing, and system thinking. Choose a language as a vehicle for fundamentals, not as an end in itself.

## 2. Language vs. tools vs. framework

| **Thing** | **What it is** | **Examples** |
| --- | --- | --- |
| Programming language | Rules for expressing computation. | Python, JavaScript, Java, C#, C++, Go, Rust, Kotlin |
| Compiler / interpreter / runtime | Turns source into executable behavior or executes it. | JVM, .NET runtime, Python interpreter, Go compiler, Rust compiler |
| Standard library | Built-in APIs supplied with the language/platform. | Python stdlib, Java Collections, .NET BCL |
| Package manager | Installs and manages dependencies. | npm, pip, Maven/Gradle, NuGet, Cargo, Go modules |
| Framework | Higher-level structure for building applications. | React, Spring, ASP.NET Core, Django, Angular |
| IDE/editor | Environment for writing, navigating, debugging and refactoring code. | VS Code, IntelliJ IDEA, Visual Studio, PyCharm |
| Build tool | Automates compilation, bundling, testing and packaging. | Maven, Gradle, MSBuild, Vite, CMake |
| Version control | Tracks source changes and collaboration. | Git, GitHub, GitLab |

**Common interview check:** juniors are frequently asked to explain the difference between a library and a framework ("who calls whom" — your code calls a library; a framework calls your code) and between a language and its runtime. Being able to answer these crisply signals maturity.

## 3. How code gets executed

There is no single execution model. Common models include:

- **Ahead-of-time compilation:** source is compiled before execution into native machine code. C, C++, Go and Rust commonly use this model.
- **Bytecode + virtual machine:** source is compiled to an intermediate representation and executed by a runtime. Java compiles to JVM bytecode; C# normally compiles to .NET intermediate language.
- **Interpreted / runtime execution:** source or an intermediate form is executed by a language runtime. Python and JavaScript are commonly described this way, although modern implementations use additional compilation techniques such as JIT compilation.
- **Transpilation:** one source language is transformed into another language or representation. TypeScript is typically transformed into JavaScript before execution.

Important: labels such as 'compiled' and 'interpreted' are useful but simplified. Modern runtimes can combine parsing, bytecode/intermediate representations, JIT compilation, caching, optimization and native execution.

### 3.1 Deep dive: what actually happens when you "run" Python or JavaScript

1. **Lexing/parsing:** source text is tokenized and parsed into an abstract syntax tree (AST).
2. **Lowering:** the AST is lowered to bytecode (CPython compiles to `.pyc` bytecode; V8 builds Ignition bytecode).
3. **Execution + profiling:** the interpreter executes bytecode and collects type/branch profiles of hot paths.
4. **JIT optimization:** hot functions are recompiled to optimized machine code (V8's TurboFan; PyPy's tracing JIT). If assumptions are violated, the runtime *deoptimizes* back to the interpreter.
5. **Runtime services:** garbage collection, built-ins, and FFI boundaries run alongside your code.

Practical consequences: the first import of a Python module is slower than later ones, because its bytecode is then cached in a `.pyc` file (the script you start directly is compiled every time); micro-benchmarks can lie (JIT warm-up); "deopt" explains why a function suddenly becomes slow after a type change. Knowing this model is a strong mid-level interview topic.

## 4. Core concepts that transfer between languages

| **Concept** | **Why it matters** |
| --- | --- |
| Syntax | How valid code is written. |
| Semantics | What valid code means and does. |
| Variables and values | Names/references and the data they hold. |
| Types | Rules describing what values can be stored and which operations are valid. |
| Control flow | if/else, loops, branching, exceptions and early returns. |
| Functions | Reusable units of behavior with inputs and outputs. |
| Data structures | Arrays/lists, maps/dictionaries, sets, queues, trees, graphs, etc. |
| Modules/packages | Ways to organize and reuse code. |
| Error handling | Exceptions, error values, result types, validation and recovery. |
| Concurrency | Doing multiple activities concurrently using threads, async tasks, actors, goroutines, etc. |
| Memory | Stack/heap concepts, allocation, references, ownership, garbage collection or manual management. |
| I/O and networking | Files, processes, HTTP, sockets, databases and external services. |
| Testing | Unit, integration, API, component, end-to-end, performance and security testing. |
| Debugging | Finding the cause of incorrect behavior using logs, breakpoints, traces and minimal reproductions. |

### 4.1 Deep dive: type systems — the single most transferable concept

A language's type system determines a large part of its "feel", its error profile, and what refactoring is safe.

| **Axis** | **Meaning** | **Examples** |
| --- | --- | --- |
| Static vs. dynamic | Types checked at compile time vs. at runtime. | Java, C#, Rust, TS (static) vs. Python, JS, Ruby (dynamic) |
| Strong vs. weak | How much implicit conversion/coercion is allowed. | Python (strong) vs. JavaScript's `==` coercion (weak) |
| Nominal vs. structural | Types matched by declared name vs. by shape. | Java/C# (nominal) vs. TypeScript/Go interfaces (structural) |
| Explicit vs. inferred | Types written out vs. deduced by the compiler. | Haskell/Rust (heavy inference), Java pre-10 (explicit) |
| Nullability | Whether `null`/`None` is part of every type. | Kotlin/Swift/Rust/TS (`strictNullChecks`) separate nullable types; Java's `Optional` and Python's `typing.Optional` approximate this |

Why this matters as you grow:

- **Dynamic + gradual typing** is the industry's dominant compromise: Python's `typing` (mypy/pyright) and TypeScript exist precisely because large codebases need static guarantees without losing dynamic flexibility.
- **Generics** let you write code that works over many types safely; understanding variance (`in`/`out`, covariance/contravariance) is a genuine mid-level discriminator.
- **Sum types / pattern matching** (`enum` + `match` in Rust, sealed classes in Java/Kotlin, discriminated unions in TypeScript) push you toward modeling invalid states as unrepresentable — a habit that prevents whole categories of bugs.
- **Testing types:** in a statically typed language, the compiler is a fast, free test suite; you can then spend your unit tests on behavior. In a dynamically typed language, you need more tests to cover what the compiler would have caught.

## 5. Major languages and where they fit

| **Language** | **Typical strengths / ecosystems** | **Good learning focus** | **Common use** |
| --- | --- | --- | --- |
| Python | Readable syntax, broad standard library, large ecosystem. | Functions, data structures, OOP, typing, testing, packaging. | Automation, backend, data, AI/ML, scripting, QA |
| JavaScript | Web-native language with mature browser and server ecosystems. | Async programming, DOM, modules, promises, APIs. | Frontend, Node.js backend, tooling, automation |
| TypeScript | JavaScript plus static type checking. | Types, narrowing, generics, modules, compiler options. | Web apps, Node.js, large JS codebases, test automation |
| Java | Mature JVM ecosystem, strong typing, extensive enterprise tooling. | OOP, collections, generics, exceptions, concurrency, JVM. | Backend, enterprise, Android history/ecosystem, services |
| C# | Modern strongly typed language for .NET. | OOP, LINQ, async/await, generics, .NET runtime. | Backend, enterprise, desktop, cloud, games with Unity |
| C++ | Performance, low-level control and mature systems ecosystem. | Memory, RAII, templates, STL, build systems. | Systems, embedded, games, performance-critical software |
| Go | Simple syntax, fast compilation, built-in concurrency model. | Packages, interfaces, errors, goroutines, channels, testing. | Cloud services, networking, infrastructure, tooling |
| Rust | Memory safety without traditional garbage collection. | Ownership, borrowing, traits, lifetimes, Result/Option. | Systems, infrastructure, security-sensitive and performance software |
| Kotlin | Concise JVM language with strong interoperability with Java. | Null safety, classes, collections, coroutines. | Android, JVM backend, multiplatform |
| Swift | Apple ecosystem language with strong type and safety features. | Optionals, structs/classes, protocols, concurrency. | iOS/macOS/watchOS/tvOS |
| PHP | Web-focused language with a very large installed base. | Modern PHP, OOP, Composer, HTTP, testing. | Web backends and CMS ecosystems |
| Ruby | Expressive syntax and productive web ecosystem. | Objects, blocks, metaprogramming basics, testing. | Web development, automation, scripting |

### 5.1 Expanded language profiles (2026 view)

- **Python** — The default language of data and AI, used by 58% of respondents in the 2026 Stack Overflow survey. Modern Python means type hints, uv and Ruff for tooling, and async. Still the strongest pick for QA automation and data work.
- **TypeScript** — The language of large-scale web work: first by GitHub contributors in 2025 and 2026. TypeScript 7 (July 2026) has a compiler rewritten in Go; Microsoft measured full builds 8 to 12 times faster. Core skills: generics, discriminated unions and strict mode.
- **JavaScript** — The most-used language for the 12th year in a row (62% in 2026), because every browser runs it. Learn the runtime (event loop, promises) as deeply as the syntax.
- **Rust** — The most admired language for about ten years, and now the 12th most used (18% in 2026). Learn ownership first: a slow start that pays off in systems work and high-performance backends.
- **Go** — the pragmatic cloud/infrastructure language (Kubernetes, Docker, most CNCF projects). Fast to learn if you come from Python/Java; broad demand, small language surface.
- **Java / C#** — the enterprise workhorses. Huge, stable job markets, modernized actively (records, pattern matching, virtual threads in Java; top-level statements, Span, minimal APIs in C#). Excellent first "big company" languages.
- **C++** — not growing in usage but concentrated in high-value domains (games, HFT, embedded, browsers). Learn if you're targeting those domains specifically.
- **Kotlin** — the default for Android and increasingly common server-side (Ktor, Spring support). Coroutines are the key differentiating skill.
- **Swift** — Apple platforms only, but that ecosystem is stable. SwiftUI + async/await is the modern core.

## 5.2 Memory models compared

| **Model** | **Languages** | **Tradeoff** |
| --- | --- | --- |
| Garbage collected (tracing) | Java, Kotlin, C#, Go, JavaScript, Ruby | Easiest to use; pauses/overhead; Go's GC is tuned for low latency |
| Reference counting | Python, PHP, Swift, Rust (Rc/Arc) | Memory is freed at a predictable moment, but objects that refer to each other are never freed by counting alone. Python and PHP add a cycle collector; in Swift and Rust you break the cycle with a weak reference. |
| Ownership / borrow checker | Rust | No GC, memory safety at compile time; steeper learning curve |
| Manual management | C, C++ | Maximum control; entire bug classes (use-after-free, leaks) are your responsibility |

Mid-level engineers should be able to explain *why* GC exists, what a memory leak looks like in a GC language (unintentionally retained references), and when ownership-based or manual management is worth the cost.

## 5.3 SQL & database programming

SQL (Structured Query Language) is generally considered a programming language, more specifically a domain-specific language (DSL) for querying and managing relational databases. It is declarative: developers describe the desired data operation or result, while the database management system determines how to execute it. SQL complements general-purpose languages such as Python, Java, C#, JavaScript, Go, and Rust.

### Core SQL skills

- SELECT, INSERT, UPDATE and DELETE
- WHERE, ORDER BY, LIMIT/OFFSET and filtering
- JOINs: INNER, LEFT and other dialect-supported joins
- Aggregation: COUNT, SUM, AVG, MIN, MAX, GROUP BY and HAVING
- Subqueries and Common Table Expressions (CTEs)
- Tables, rows, columns, primary keys, foreign keys and constraints
- Transactions, COMMIT, ROLLBACK and practical ACID concepts
- Indexes, query plans and basic query-performance analysis
- SQL injection prevention using parameterized queries/prepared statements
- Database migrations, seed data and test-data management
- SQL dialect differences: PostgreSQL, MySQL, SQL Server/T-SQL, Oracle and SQLite

### SQL learning progression

- **Internship:** basic queries, filtering, sorting, simple JOINs, CRUD operations and schema concepts.
- **Junior:** multi-table joins, aggregation, transactions, constraints, indexes, migrations and test data.
- **Mid-level:** execution plans, query optimization, concurrency/isolation, locking, advanced SQL and database modeling.

| **Database** | **Limit rows** | **Auto-increment key** | **Notes** |
| --- | --- | --- | --- |
| PostgreSQL | `LIMIT n OFFSET m` | `GENERATED … AS IDENTITY` or `SERIAL` | Standards-focused, feature-rich (JSONB, arrays); a common default for new projects |
| MySQL | `LIMIT n OFFSET m` or `LIMIT m, n` | `AUTO_INCREMENT` | Widely deployed in web stacks; InnoDB is the transactional engine |
| SQL Server (T-SQL) | `TOP n` or `OFFSET m ROWS FETCH NEXT n ROWS ONLY` | `IDENTITY(1,1)` | Microsoft/.NET ecosystem; T-SQL procedural extensions |
| Oracle | `FETCH FIRST n ROWS ONLY` (12c+), historically `ROWNUM` | Identity columns (12c+) or sequences | Enterprise and finance; PL/SQL; empty string is treated as NULL |
| SQLite | `LIMIT n OFFSET m` | `INTEGER PRIMARY KEY` | Embedded single-file database; ideal for learning, tests and tools |

**Portable habit:** learn standard SQL first (PostgreSQL or SQLite are good places to practise), then look up dialect details when a job needs them. Never build SQL by concatenating user input; always use parameterized queries.

## 6. Language popularity in 2026

Popularity depends on how you measure it — different trackers crown different "winners":

- **Surveys (used in the past year):** JavaScript leads with 62.0%, for the 12th year in a row, followed by SQL (58.4%), HTML/CSS (58.2%) and Python (58.0%) (Stack Overflow Developer Survey 2026, 14,099 answers to this question, data under ODbL 1.0).
- **GitHub activity (contributors):** TypeScript was first in 2025 and again in 2026, ahead of Python and JavaScript (GitHub Octoverse 2026, from press reports).
- **Search interest (TIOBE, December 2026):** Python leads with 22.49%, ten points ahead of C (12.13%).
- **Admiration:** Rust had the highest share of users who want to keep using it (72%) in the Stack Overflow survey 2025.

**Interpretation for learners:** JavaScript/TypeScript dominate web work; Python dominates data and AI; SQL is used by 58% of respondents and is worth learning whatever your primary language is.

## 7. AI-assisted development

AI coding assistants are part of daily work: of the developers who use them, 73% do so every day (Stack Overflow survey 2026). This changes *what* to learn:

- **Fundamentals matter more, not less.** Assistants accelerate people who can review, correct, and verify generated code; they amplify gaps for those who can't. Reading code and debugging skills are now first-class interview material.
- **Prompting is a skill, verification is the career.** Learn to describe requirements precisely (inputs, outputs, edge cases, constraints) — then test the result like any other code you didn't write.
- **Know what you ship.** You own the license, security, and correctness implications of AI-generated code. Never commit secrets to assistants; scan generated dependencies.
- **Language choice synergy.** Assistants perform best in mainstream languages (Python, TypeScript, Java) with large training corpora; expect weaker help in niche languages and internal frameworks.
- **What still differentiates engineers:** problem decomposition, architecture, debugging production systems, and judgment about tradeoffs — exactly the skills in Sections 9–11 below.

## 8. Internship / beginner expectations

The goal is not to know every feature. A beginner should be able to understand a problem, write small programs, run them, debug them, test them, and explain the result.

- Understand variables, primitive/common types, operators, conditions, loops and functions.
- Use basic collections and choose an appropriate structure for a simple problem.
- Read existing code and follow data flow through functions/modules.
- Use Git: clone, branch, status, diff, commit, pull, push and resolve simple conflicts.
- Use an IDE/editor, terminal, formatter and debugger.
- Install dependencies and understand a basic package/build configuration.
- Write basic automated tests and understand assertions, fixtures/setup and test isolation.
- Read error messages and create a minimal reproducible example.
- Understand HTTP, JSON, REST basics and common client/server terminology.
- Know basic security hygiene: do not commit secrets, validate input, understand authentication vs authorization.

**Realistic 3-month plan:** weeks 1–4 fundamentals + one language; weeks 5–8 small projects with tests and Git; weeks 9–12 a small API or automation project with CI and code review from a mentor.

## 9. Junior developer expectations

- Build small-to-medium features with limited supervision.
- Work comfortably with the language's idioms rather than translating another language literally.
- Use modules, interfaces/abstractions, dependency management and configuration correctly.
- Write meaningful unit and integration tests; understand mocks/stubs and their tradeoffs.
- Debug defects systematically using logs, stack traces, breakpoints, traces and source control.
- Review pull requests and explain tradeoffs in readability, reliability, performance and maintainability.
- Understand database basics, transactions, indexes and common API failure modes.
- Understand asynchronous/concurrent execution where relevant to the ecosystem.
- Use CI pipelines and quality gates; understand linting, formatting, tests, builds and artifacts.
- Recognize common security issues such as injection, broken access control, insecure secrets and unsafe dependencies.
- Use AI assistants responsibly: generate, then verify — and be able to explain every line you merge.

## 10. Mid-level developer expectations

- Design components and interfaces with clear responsibilities and dependency boundaries.
- Choose data structures and algorithms based on complexity and operational constraints.
- Reason about performance, memory, concurrency, failure recovery and observability.
- Understand runtime behavior: garbage collection, virtual machines/JITs, compilation, networking and OS interactions as relevant.
- Lead debugging of production-like failures and distinguish symptoms from root causes.
- Design test strategies, not merely individual tests.
- Manage dependencies, version compatibility, migrations and backward compatibility.
- Make architectural tradeoffs explicit and evaluate reversibility and operational risk.
- Mentor junior developers through code reviews, pairing and technical explanations.
- Contribute to technical standards and automation while avoiding unnecessary complexity.
- Evaluate AI tooling critically: where it speeds the team up, where it creates review burden or risk.

## 11. Language-specific learning depth

| **Stage** | **What to learn deeply** | **What can wait** |
| --- | --- | --- |
| Internship | Syntax, types, control flow, functions, collections, basic OOP, errors, tests, Git, debugging. | Advanced metaprogramming, compiler internals, advanced concurrency, micro-optimizations. |
| Junior | Idioms, modules, dependency management, testing, async/concurrency basics, APIs, databases, CI/CD. | Language-spec edge cases and highly specialized runtime internals unless job-relevant. |
| Mid-level | Runtime behavior, architecture, performance, observability, security, concurrency, design tradeoffs. | Knowing every library/framework feature by memory; use documentation effectively instead. |

## 12. Choosing a first or next language

Choose based on the target work, not popularity alone.

| **Goal** | **Languages worth considering** | **Why** |
| --- | --- | --- |
| Web frontend | JavaScript / TypeScript | Browser ecosystem and modern web tooling. |
| QA automation | TypeScript / JavaScript, Python, Java, C# | Strong automation ecosystems and good integration with test tools. |
| Backend services | Java, C#, Go, Python, TypeScript, Kotlin | Mature frameworks and service ecosystems. |
| Systems / performance | C++, Rust, Go | Control, predictable performance or efficient systems development. |
| Data / AI / automation | Python | Strong libraries and productive scripting/data workflows. |
| Android | Kotlin | Modern Android ecosystem. |
| Apple platforms | Swift | Native Apple development. |

**A common two-language combo:** Python (data/automation/testing breadth) + TypeScript (product/web work) covers an enormous share of 2026 job postings. Add Go or Rust later if you move toward infrastructure or systems.

## 13. Programming languages from a QA perspective

A QA engineer does not need to become a full-time developer to benefit from programming. Programming literacy improves test design, automation, API testing, debugging, log analysis, CI/CD work and communication with developers.

- Read production code to identify testable behavior, boundaries and failure paths.
- Write deterministic automation rather than fragile UI scripts.
- Generate test data programmatically, including boundary and invalid data.
- Validate API contracts, status codes, headers, JSON schemas and error behavior.
- Build helpers/fixtures that reduce duplication without hiding important behavior.
- Use parameterized tests for equivalence classes and boundary-value analysis.
- Inspect asynchronous behavior and race conditions when testing distributed or multi-user systems.
- Run static analysis, linters, dependency checks and security scanners in CI.
- **New:** treat AI-generated test code like AI-generated product code — verify assertions actually assert behavior, not implementation details.

**ISTQB and programming languages:** ISTQB certifications are tool- and language-agnostic: they do not teach or require proficiency in any specific programming language. ISTQB focuses strictly on software testing methodologies, principles, terminology and frameworks. The programming skills in this guide complement a certification; they are not part of it.

## 14. Recommended learning sequence

1. Programming fundamentals: values → variables → types → expressions → control flow.
2. Functions and decomposition: inputs, outputs, side effects and reusable modules.
3. Collections and data structures.
4. Error handling and defensive programming.
5. Object-oriented and/or functional concepts; understand when each is useful.
6. Git and collaborative development.
7. Testing: unit → integration → API/component → end-to-end.
8. HTTP, JSON, REST APIs, SQL and relational databases (see §5.3).
9. Package management and build tools.
10. Debugging, logging and observability.
11. Concurrency/asynchronous programming.
12. Security and dependency management.
13. Performance and profiling.
14. Architecture and maintainability.

### 14.1 Structured learning path

The sequence above groups into five phases. Each phase has a goal, what to learn, what to build and "done when" criteria. Move on when you meet the criteria, not when the calendar says so. Timings assume about 10–15 hours a week; full-time learners can often halve them. Stay with one main language until phase 3, and spend most of your time building and debugging rather than watching tutorials.

| **Phase** | **Level · time** | **Goal** | **Learn** | **Build** | **Done when** |
| --- | --- | --- | --- | --- | --- |
| 1. Foundations | Intern · weeks 1–8 | Write, run and debug small programs in one language, starting from a blank file. | Steps 1–4; reading errors and stack traces; terminal, editor and debugger. | Daily exercises; a CLI calculator or task tracker with validation and tests. | You solve small problems without copying and can explain every line. |
| 2. Working like a developer | Intern · weeks 9–16 | Work the way a team works: version control, tests, APIs and a database. | Steps 5–8; SQL at internship level. | A REST API client that stores results in SQLite; every change via branch + PR. | Tests run with one command and pass in CI; you write a two-table JOIN unaided. |
| 3. Building real services | Junior · months 5–9 | Ship small-to-medium features with limited supervision. | Steps 9–10; SQL at junior level; idiomatic code. | A CRUD API with a real database, migrations and seed data; integration tests against a disposable database. | You give useful code-review feedback; schema changes only via migrations. |
| 4. Production thinking | Junior → Mid · months 10–18 | Keep software correct under load, failure and attack. | Steps 11–13; SQL at mid level (plans, isolation, locking); logs, metrics, traces. | Add authentication, rate limiting and metrics; fix one slow query using its execution plan. | You explain failures from logs and traces and measure before optimising. |
| 5. Mid-level engineering | Mid · month 18 onward | Own components end to end and help others grow. | Step 14; runtime internals; database modelling; a second language with a different model. | A multi-service or production-like system; mentor a junior through a feature. | You make trade-offs explicit and could teach every section of this guide. |

## 15. Practical project progression

| **Level** | **Project** | **Skills demonstrated** |
| --- | --- | --- |
| Internship | CLI calculator / task tracker | Syntax, functions, collections, validation, tests |
| Internship | Small REST API client | HTTP, JSON, error handling, test data |
| Junior | CRUD API + database | Architecture, persistence, validation, integration tests |
| Junior | UI + API automated test project | Fixtures, page objects where useful, API helpers, CI |
| Junior → Mid | Service with authentication and observability | Security, logging, metrics, failure handling |
| Mid | Multi-service or production-like system | Contracts, resilience, concurrency, performance, architecture |

**Portfolio tips:** one finished, tested, documented project with a README, CI badge and live demo beats five half-finished repos. Write the README for a hiring engineer: problem, design choices, how to run it, known limitations.

## 16. Common beginner mistakes

- Learning syntax without learning debugging.
- Copying framework code without understanding the underlying language.
- Using libraries before understanding the standard library and basic abstractions.
- Overusing inheritance instead of simpler composition.
- Ignoring error handling because the happy path works.
- Writing tests that only repeat implementation details.
- Treating asynchronous code as if it were always sequential.
- Committing secrets or assuming client-side code is trusted.
- Optimizing performance before measuring it.
- Trying to memorize documentation instead of learning how to navigate it.
- **New:** pasting AI-generated code without understanding it, and chasing "trendy" languages before fundamentals are solid.

## 17. Reference map (expanded)

**Official documentation:**
- **Python: Official Python Tutorial —** https://docs.python.org/3/tutorial/index.html
- **JavaScript: MDN JavaScript Guide —** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- **TypeScript: TypeScript Handbook —** https://www.typescriptlang.org/docs/handbook/intro
- **Java: Dev.java Learn Java —** https://dev.java/learn/
- **C#: Microsoft Learn — Tour of C# —** https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/overview
- **Go: Go Documentation —** https://go.dev/doc/ · **A Tour of Go —** https://go.dev/tour/
- **Kotlin: Kotlin Basic Syntax —** https://kotlinlang.org/docs/basic-syntax.html
- **Rust: The Rust Book —** https://doc.rust-lang.org/book/ · **Rust by Example —** https://doc.rust-lang.org/rust-by-example/
- **C++: cppreference —** https://en.cppreference.com/
- **Swift: The Swift Programming Language —** https://www.swift.org/documentation/
- **PHP: PHP Manual —** https://www.php.net/manual/
- **SQL: PostgreSQL Tutorial —** https://www.postgresql.org/docs/current/tutorial.html
- **Ruby: Official Ruby documentation —** https://docs.ruby-lang.org/en/
- **Security: OWASP Cheat Sheet Series —** https://cheatsheetseries.owasp.org/
- **Security: OWASP Top 10:2025 —** https://owasp.org/Top10/2025/
- **Security: CWE Top 25 —** https://cwe.mitre.org/top25/

**Practice** (checked September 2026; the two security sites added January 2027):
- **freeCodeCamp** (free interactive courses and certificates) — https://www.freecodecamp.org/learn/
- **The Odin Project** (free full-stack web curriculum with projects) — https://www.theodinproject.com/
- **Codewars** (coding exercises in 50+ languages) — https://www.codewars.com/
- **Advent of Code** (yearly puzzles, full archive since 2015) — https://adventofcode.com/
- **Go by Example** (annotated, runnable go programs) — https://gobyexample.com/
- **Rust by Example** (runnable rust examples) — https://doc.rust-lang.org/rust-by-example/
- **Learn Git Branching** (interactive git practice in the browser) — https://learngitbranching.js.org/
- **SQLBolt** (interactive sql lessons) — https://sqlbolt.com/
- **PostgreSQL Exercises** (SQL practice on a real schema) — https://pgexercises.com/
- **Use The Index, Luke** (SQL indexing and performance) — https://use-the-index-luke.com/
- **roadmap.sh** (role-based learning roadmaps) — https://roadmap.sh/
- **Web Security Academy** (free lessons and legal practice labs on web vulnerabilities) — https://portswigger.net/web-security
- **OWASP Juice Shop** (a deliberately vulnerable shop to run on your own computer) — https://owasp.org/www-project-juice-shop/

## 18. Source-backed notes

Official sources reinforce several important learning principles: Python's tutorial emphasizes that it is designed for programmers new to Python rather than absolute beginners; MDN separates JavaScript beginner material, guides and reference material; TypeScript explicitly positions its handbook as a practical guide while separating deeper reference material; Go provides tutorials, language specification, testing and fuzzing material; Java's official learning path progresses from first code through language basics, OOP, generics, exceptions and JVM tooling.

Landscape data (Sections 5.1, 6, 7) is drawn from the Stack Overflow Developer Survey 2026, GitHub Octoverse 2026 (from press reports) and the TIOBE Index (December 2026). Popularity figures vary by methodology: treat any single ranking as one signal, not ground truth.

Checked on 1 January 2027: Stack Overflow Developer Survey 2026, TIOBE Index, OWASP Top 10:2025, CWE Top 25 2026, and versions on endoflife.date, npm and GitHub. Checked in September 2026: the language documentation listed in Section 17.

## 19. QA-style verification checklist

- Can the learner explain the difference between a language, runtime, library and framework?
- Can they run code from both an IDE and a terminal?
- Can they interpret a compiler/interpreter/runtime error?
- Can they write a small function and test normal, boundary and invalid inputs?
- Can they trace data through modules and identify side effects?
- Can they explain where dependencies come from and how versions are controlled?
- Can they reproduce a defect before attempting a fix?
- Can they explain what their tests prove — and what they do not prove?
- Can they identify at least one performance, reliability and security risk in a small application?
- Can they review AI-generated code and explain why it is (or is not) correct and safe?

## 20. Common pitfalls by language

Every language has its own favourite ways to go wrong. Each item below is a prompt for a code review, not a finding: confirm it in the actual source (file and line), and check whether your framework or linter already prevents it before you call it a bug.

### Habits that apply to every language

- [ ] No secrets in code, logs, error messages, URLs or committed configuration: use environment variables or a secret store, and a scanner such as gitleaks.
- [ ] Validate input at every trust boundary: network, files, environment, inter-process messages and deserialized data.
- [ ] Put timeouts, retries with backoff and cancellation on every network and subprocess call.
- [ ] Catch specific errors, then handle or re-raise them. When something fails, fail closed: deny access rather than grant it.
- [ ] Bound resource use: memory, CPU, file handles, connections, recursion depth and request size.
- [ ] Use vetted libraries for cryptography and a cryptographically secure random source for tokens, IDs and keys. Never invent your own.
- [ ] Pin dependencies with a lockfile and check them with an audit tool (npm audit, pip-audit, OSV-Scanner) before updating.
- [ ] Keep runtimes and dependencies patched, and know when your language version reaches end of life.
- [ ] Run containers as a non-root user from pinned images, with no secrets in layers or build arguments.
- [ ] Test the negative and boundary cases and the critical paths, not only the happy path.

### Pitfalls in your language

**Python**

- *Security:*
  - `eval` and `exec`; `pickle`, `marshal` or `yaml.load` on untrusted data (use `yaml.safe_load`)
  - `subprocess` with `shell=True`; SQL built with string formatting
  - `requests` with `verify=False`; `tempfile.mktemp`; `random` for secrets (use `secrets`)
  - XML parsed without `defusedxml`; Flask or Django left in `DEBUG` mode
- *Reliability:*
  - Mutable default arguments; a bare `except`
  - `assert` used for validation (it is stripped under `-O`)
  - Files and connections not closed (use `with`); `requests` without a timeout; blocking calls inside `async` code
- *Tools:* Bandit, Ruff, mypy, pip-audit, Semgrep

**JavaScript / TypeScript**

- *Security:*
  - Prototype pollution; `eval`, `new Function` and string timers
  - `innerHTML`, `document.write` and `dangerouslySetInnerHTML` with untrusted data (XSS); open redirects
  - `child_process.exec` with user input; `Math.random` for tokens
  - Secrets in client bundles or source maps; regexes that backtrack catastrophically (ReDoS); vulnerable transitive dependencies
- *Reliability:*
  - Unhandled promise rejections; a missing `await`; `==` coercion
  - Shared mutable state across requests; leaked event listeners and timers
  - `any` abuse and unchecked casts in TypeScript
- *Tools:* ESLint (with security rules), tsc --strict, npm audit, OSV-Scanner, Semgrep

**Java and Kotlin**

- *Security:*
  - Deserialization with `ObjectInputStream`; XXE in XML parsers (disable DTDs and external entities)
  - SQL built by concatenation; expression-language (SpEL) injection
  - Log4Shell-class issues: untrusted data in log lookups, outdated logging libraries
  - Exposed Spring Boot actuator endpoints; CSRF protection disabled without a reason
- *Reliability:*
  - Resources not closed (use try-with-resources); null handling
  - Non-thread-safe shared state and unsynchronised collections; a swallowed `InterruptedException`
- *Tools:* SpotBugs with Find Security Bugs, Error Prone, OWASP Dependency-Check, Semgrep

**C# and .NET**

- *Security:*
  - SQL built by concatenation; `BinaryFormatter` and other unsafe deserializers
  - Weak crypto (MD5, SHA-1, DES); hardcoded connection strings
  - Missing `[Authorize]` or policy gaps; model-binding over-posting
- *Reliability:*
  - Missing `using`/`Dispose`; `async void`
  - `.Result` and `.Wait()` deadlocks; a scoped service captured by a singleton
  - Nullable warnings ignored
- *Tools:* .NET analyzers (nullable reference types on), dotnet list package --vulnerable, Semgrep

**Go**

- *Security:*
  - `InsecureSkipVerify`; `math/rand` for secrets (use `crypto/rand`)
  - SQL built by concatenation; path traversal on user-supplied paths; template injection
- *Reliability:*
  - Ignored errors; goroutine leaks; data races
  - Unbounded reads (`io.ReadAll` on untrusted bodies); HTTP clients and servers without timeouts
  - `defer` inside loops; writes to a nil map
- *Tools:* go vet, staticcheck, gosec, go test -race, govulncheck

**PHP**

- *Security:*
  - `include`/`require` with user input (LFI/RFI); `unserialize` on untrusted data
  - SQL built by concatenation; type juggling with loose `==`
  - File-upload handling; session fixation; `display_errors` on in production
- *Tools:* PHPStan or Psalm, composer audit, Semgrep

**Ruby**

- *Security:*
  - `eval`, and `send`/`public_send` with user input
  - Mass assignment (use strong parameters); `YAML.load` on untrusted data (use `YAML.safe_load`)
  - Shell calls (backticks, `system`) with interpolated input; SQL fragments built from params
- *Tools:* Brakeman (Rails), RuboCop, bundler-audit

**Rust**

- *Security:*
  - `unsafe` blocks without a documented invariant
  - `unwrap`, `expect` and unchecked indexing that can panic on untrusted input (denial of service); integer overflow that wraps in release builds
- *Reliability:*
  - Blocking calls inside async code; unbounded channels and queues
- *Tools:* Clippy, cargo-audit, cargo-deny, Miri (for unsafe code)

**C and C++**

- *Security:*
  - Buffer overflows (`strcpy`, `gets`, unchecked indexing); use-after-free and double free
  - Format-string bugs; integer overflow before allocation; uninitialised memory
  - Time-of-check to time-of-use races on files
- *Reliability:*
  - Undefined behaviour; leaks; data races; ignored return values
- *Tools:* Compiler warnings (-Wall -Wextra), clang-tidy, cppcheck, AddressSanitizer and UBSan, Fuzzing (libFuzzer, AFL++)

**SQL and data access**

- *Security:*
  - Dynamic SQL built by concatenation
  - Application accounts with owner or DBA rights; sensitive columns unencrypted or unmasked in non-production copies
- *Reliability:*
  - Missing transactions around multi-step writes; N+1 queries
  - Missing indexes on filter and join columns; implicit type conversions that defeat indexes; no migration rollback plan
- *Tools:* SQLFluff, The database's EXPLAIN plans

**Bash and PowerShell**

- *Security:*
  - **Bash:** `curl \| sh`; `eval`; predictable or world-writable temp files (use `mktemp`)
  - **PowerShell:** `Invoke-Expression`; plaintext secrets and `-AsPlainText` conversions
- *Reliability:*
  - **Bash:** unquoted variables; missing `set -euo pipefail`; parsing `ls` output; `rm -rf` with an unchecked variable
  - **PowerShell:** `-ExecutionPolicy Bypass` as a habit; missing `-ErrorAction Stop` with `try`/`catch`; unvalidated path input
- *Tools:* ShellCheck, PSScriptAnalyzer

**Infrastructure as code and CI**

- *Security:*
  - **Dockerfile:** running as root; `latest` or unpinned base images; secrets in layers or build arguments; `curl \| sh`; `ADD` from remote URLs
  - **Terraform and cloud:** public buckets; wildcard IAM; secrets in state or variable files; unencrypted storage; open security groups
  - **GitHub Actions and other CI:** unpinned third-party actions (pin to a commit SHA); `pull_request_target` running untrusted code; untrusted event values interpolated into `run:` scripts; over-broad token permissions; secrets echoed to logs
- *Tools:* hadolint, Trivy, Checkov, actionlint

### Risky vs. safer: six examples that were run

**Python: Mutable default argument.** Default values are evaluated once, when the function is defined, so every call that omits `tags` shares the same list. Use `None` as the default and build the list inside.

Risky:

```python
def add_tag(tag, tags=[]):        # the default list is created once, not per call
    tags.append(tag)
    return tags

print(add_tag("a"))               # ['a']
print(add_tag("b"))               # ['a', 'b']  <- state leaked between calls
```

Safer:

```python
def add_tag(tag, tags=None):
    if tags is None:
        tags = []                 # a fresh list on every call
    tags.append(tag)
    return tags

print(add_tag("a"))               # ['a']
print(add_tag("b"))               # ['b']
```

**JavaScript: Untrusted text in innerHTML (XSS).** With `innerHTML` the browser builds an `img` element from the text and runs its `onerror` handler; `textContent` treats the same string as plain text. If you must insert HTML, sanitise it first (for example with DOMPurify).

Risky:

```js
const name = '<img src=x onerror="alert(1)">';   // imagine it came from a URL or a form
box.innerHTML = 'Hello, ' + name;                // parsed as HTML: the handler runs
```

Safer:

```js
const name = '<img src=x onerror="alert(1)">';   // the same untrusted input
box.textContent = 'Hello, ' + name;              // shown as plain text, never parsed as HTML
```

**Java: Swallowed InterruptedException.** Catching `InterruptedException` clears the thread's interrupted flag. If you swallow it, the request to stop is lost; restore the flag or rethrow, so callers and thread pools can shut down cleanly.

Risky:

```java
Thread.currentThread().interrupt();       // simulate a shutdown request
try {
    Thread.sleep(5_000);
} catch (InterruptedException e) {
    // swallowed: nobody learns that this thread was asked to stop
}
System.out.println(Thread.currentThread().isInterrupted());   // false
```

Safer:

```java
Thread.currentThread().interrupt();       // simulate a shutdown request
try {
    Thread.sleep(5_000);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();   // restore the flag so callers can react
    return;                               // inside a void method
}
```

**C#: async void.** Reserve `async void` for event handlers. Everywhere else return `Task`, so errors travel to the caller. Written as top-level statements (.NET 10).

Risky:

```csharp
static async void SaveAsync()               // async void: the caller can neither await it nor catch its exception
{
    await Task.Delay(10);
    throw new InvalidOperationException("save failed");
}

try { SaveAsync(); }
catch (Exception) { Console.WriteLine("never printed"); }   // the exception escapes: unhandled, the process crashes
```

Safer:

```csharp
static async Task SaveAsync()               // returns a Task the caller can await
{
    await Task.Delay(10);
    throw new InvalidOperationException("save failed");
}

try { await SaveAsync(); }
catch (InvalidOperationException e) { Console.WriteLine($"caught: {e.Message}"); }
```

**SQL: SQL built from user input.** Shown with Python's `sqlite3` on a table of three users: the concatenated query returned all three, the parameterised one returned none. Every database driver offers placeholders; use them instead of building SQL text.

Risky:

```python
name = "x' OR '1'='1"                       # attacker-controlled input
rows = db.execute(f"SELECT * FROM users WHERE name = '{name}'").fetchall()   # the quote ends the string: every row comes back
```

Safer:

```python
name = "x' OR '1'='1"
rows = db.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall()  # the value is data, never SQL: no rows
```

**Bash: Unquoted variable.** Unquoted, the shell splits the value at the space and passes two arguments. In the test folder it deleted an unrelated file named `my` and left `my notes.txt` in place. Quote every expansion, and let ShellCheck catch the ones you miss.

Risky:

```bash
file="my notes.txt"
rm $file            # word splitting: runs rm my notes.txt, so a different file named "my" is deleted
```

Safer:

```bash
file="my notes.txt"
rm -- "$file"       # one argument, spaces intact; -- stops a leading dash being read as an option
```

## 21. Test design in practice

You can't test everything, so testers choose the small set of inputs most likely to expose a defect.

| Technique | Idea | Example |
| --- | --- | --- |
| Equivalence partitioning | Split inputs into valid and invalid classes and test one value from each. | An age field that accepts 18 to 65: below 18, 18 to 65, above 65, not a number, empty. Five tests instead of fifty. |
| Boundary value analysis | Test just below, on and just above each edge of a range. | 17, 18, 19 and 64, 65, 66. Also very long strings, leap days and size limits. |
| Decision table | List every combination of conditions with its expected outcome. | Member, coupon and order over 100 give 8 combinations; merge the ones with the same outcome. |
| State-transition testing | Test the allowed and the forbidden moves between states. | An order may go draft → submitted → approved; approved → draft must be refused. |
| Pairwise testing | Cover every pair of parameter values instead of every combination. | Browser × OS × locale: a tool such as PICT builds the smallest set; add the riskiest combinations by hand. |
| Error guessing | Probe the places where experience says things break. | Double-click on submit, the back button after submit, a huge pasted text, an expired token. |
| Exploratory charter | A time-boxed mission with notes on what you found. | Explore checkout with expired cards to discover how errors are shown (30 to 60 minutes). |
| Property-based and fuzz testing | State a rule that must always hold and let a tool generate the inputs. | Sorting never changes the number of items: Hypothesis, fast-check or `go test -fuzz` try thousands of lists. |

**Boundary values.** For a range from *min* to *max*, test min − 1, min, min + 1, max − 1, max and max + 1. For an age field that accepts 18 to 65 that is 17, 18, 19, 64, 65 and 66.

**Severity** is impact times likelihood, each scored from 1 to 5. One convention, not a standard: teams define their own scales. Severity is how bad a defect is if it ships; priority, how soon to fix it, is a separate decision.

| Severity | Score | Meaning | Example |
| --- | --- | --- | --- |
| Critical | 20–25 | Data loss or corruption, a security breach, or a core journey that is impossible with no workaround. | Any signed-in user can read another user's orders. |
| High | 12–19 | A major function fails or a serious weakness exists, and the workaround is hard or risky. | Checkout fails for one payment method. |
| Medium | 6–11 | Partial loss of function, or a real weakness with a workaround or limited exposure. | A filter ignores one criterion. |
| Low | 2–5 | A minor defect with negligible impact. | A label is misaligned. |
| Informational | 0–1 | An observation or an improvement, not a defect. | An optional response header is missing. |

**Anatomy of a good bug report.** A developer should be able to reproduce the problem without asking you anything.

| Field | What to write |
| --- | --- |
| Title | One line: what is wrong and where. "Checkout returns HTTP 500 when the coupon field is empty". |
| Environment | Browser or OS and version, app version, the test account and data you used. |
| Steps | Numbered and exact, starting from a known state. Anyone should be able to follow them. |
| Expected vs. actual | What should have happened and what did happen, side by side. |
| Evidence | Real logs, requests and responses or screenshots. Mask secrets and personal data. |
| Severity and impact | A level plus one sentence on why it matters: "a signed-in user can read another user's orders". |
| Reproducible | Always, intermittent or not reproduced. If intermittent, say how often. |
| Regression test | The test that should stop the bug coming back. |

```markdown
## QA-001: <title>

- **Status:** Confirmed | Suspected
- **Severity:** Critical | High | Medium | Low | Informational, plus one line on the impact
- **Environment:** browser/OS and version, app version
- **Steps:**
  1. ...
  2. ...
- **Expected:** ...
- **Actual:** ...
- **Evidence:** logs, request/response, screenshots (secrets masked)
- **Reproducible:** Always | Intermittent | Not reproduced
- **Regression test:** ...
```

Label every finding **Confirmed** (reproduced, with evidence), **Suspected** (signs, but not proven) or **Not tested**. "I didn't see a problem" is not the same as "I checked and it's fine", so list what you didn't check as well.

**The test pyramid.** Write many fast unit tests for validation and business rules, fewer API and integration tests, and a small set of end-to-end tests for the critical journeys. Quarantine flaky tests with an owner and a deadline instead of ignoring them.

## 22. Quick reference: terminal checks for a first look at a machine

| Check | Linux | Windows (PowerShell) | macOS |
| --- | --- | --- | --- |
| Failed services | `systemctl --failed` | `Get-Service \| Where-Object { $_.Status -eq 'Stopped' -and $_.StartType -eq 'Automatic' }` | `launchctl list \| awk '$2 != 0'` |
| Top CPU consumers | `ps aux --sort=-%cpu \| head -10` | `Get-Process \| Sort-Object CPU -Descending \| Select-Object -First 10 Name, Id, CPU` | `ps aux -r \| head -10` |
| Memory | `free -h` | `Get-CimInstance Win32_OperatingSystem \| Select-Object FreePhysicalMemory, TotalVisibleMemorySize` | `vm_stat` |
| Disk space | `df -h` | `Get-PSDrive -PSProvider FileSystem` | `df -h` |
| Listening ports | `ss -tulpn` | `Get-NetTCPConnection -State Listen \| Sort-Object LocalPort` | `lsof -iTCP -sTCP:LISTEN -n -P` |
| Firewall | `sudo ufw status` | `Get-NetFirewallProfile \| Select-Object Name, Enabled` | `/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate` |
| Recent errors in the logs | `journalctl -p err --since "24 hours ago" --no-pager \| tail -50` | `Get-WinEvent -FilterHashtable @{ LogName = 'System','Application'; Level = 1,2; StartTime = (Get-Date).AddDays(-1) } -MaxEvents 50` | `log show --last 24h --predicate 'messageType == error' \| tail -50` |
| Pending updates | `apt list --upgradable 2>/dev/null \| head` | — | `softwareupdate -l` |
| System protection | — | `Get-MpComputerStatus` | `csrutil status; spctl --status` |
| Runtime versions | `python3 --version; node -v` | `python --version; node -v` | `python3 --version; node -v` |

**Read-only, but not harmless.** These commands only inspect state, but their output can contain host names, user names, paths and sometimes secrets, so redact it before sharing. Some need elevated rights (missing output means not checked, not healthy), and `softwareupdate -l` contacts Apple's servers. Run them one at a time, only on machines you own or may inspect. A failed service or a non-zero exit status is a lead, not a verdict: weigh benign explanations first, then rate what's left with the severity scale. If you see signs of a real compromise (unknown persistence, unexplained outbound connections), don't clean up: preserve the evidence and involve whoever handles incidents. A dash means there is no matching command to list.

## 23. Vulnerabilities

A vulnerability is a bug that someone else can use. Most of them belong to a small number of families that appear in every language. The hub shows a risky and a safer version of each one in up to six languages (Python, JavaScript, Java, C#, Go, PHP); the files are in `src/examples/vulns/`.

### OWASP Top 10:2025

| **Code** | **Risk** | **What it looks like** | **First defence** |
| --- | --- | --- | --- |
| A01 | Broken access control | Changing an id in the address shows another user's data; the server fetches any URL it is given | Check permission on the server for every request; deny by default |
| A02 | Security misconfiguration | Default passwords, debug mode in production, open storage buckets | One hardened, automated setup for every environment |
| A03 | Software supply chain failures | A dependency with a known hole, or a package that was taken over | Lockfile, audit in CI, few and maintained dependencies |
| A04 | Cryptographic failures | Passwords stored with a fast hash, predictable tokens, data sent without TLS | Standard libraries: Argon2id or bcrypt for passwords, a secure random source, TLS |
| A05 | Injection | User input becomes part of SQL, a shell command or HTML | Keep data and code apart: parameters, argument lists, escaping templates |
| A06 | Insecure design | No limit on password resets; prices trusted from the browser | Think through abuse cases before coding; enforce rules on the server |
| A07 | Authentication failures | Unlimited login attempts, sessions that never expire | A proven login library, multi-factor login, rate limits |
| A08 | Software or data integrity failures | Objects loaded from untrusted data; updates without a signature | Data-only formats such as JSON; verify signatures |
| A09 | Security logging and alerting failures | An attack goes on for weeks and nobody sees it | Log logins, denials and admin actions; alert on them; keep secrets out of logs |
| A10 | Mishandling of exceptional conditions | An error in the permission check lets the request through | Fail closed; handle errors where you can act on them |

### The ten most dangerous weaknesses of 2026 (CWE Top 25)

"Exploited" is the number of records in the US catalogue of vulnerabilities known to be used in attacks.

| **Rank** | **ID** | **Weakness** | **Where it hides** | **Exploited** |
| --- | --- | --- | --- | --- |
| 1 | CWE-79 | Cross-site scripting (XSS) | Pages that show user text as HTML | 3 |
| 2 | CWE-78 | OS command injection | Calls to a shell with user input | 16 |
| 3 | CWE-89 | SQL injection | Queries built by joining strings | 7 |
| 4 | CWE-306 | Missing authentication for a critical function | Admin and internal endpoints left open | 13 |
| 5 | CWE-284 | Improper access control | Rules checked in the interface but not on the server | 7 |
| 6 | CWE-94 | Code injection | `eval`, templates and plugins fed with user input | 14 |
| 7 | CWE-22 | Path traversal | File names taken from a request | 10 |
| 8 | CWE-502 | Deserialization of untrusted data | `pickle`, `unserialize`, `ObjectInputStream` | 11 |
| 9 | CWE-416 | Use after free | C and C++ code that keeps a pointer to freed memory | 5 |
| 10 | CWE-862 | Missing authorization | Actions that check who you are, but not what you may do | 2 |

### SQL injection (CWE-89, OWASP A05:2025)

Input is glued into the text of a query, so it can change what the query does: read other tables, skip a password check or delete data.

- **Why the safer version works:** The driver sends the query and the values separately. The database never reads a value as SQL, whatever it contains.
- **How to check your code:** Search for queries built with `+`, `format` or string interpolation. In a test, send a single quote: an error 500 is a warning sign. Table and column names can't be parameters, so choose them from a fixed list.

### Command injection (CWE-78, OWASP A05:2025)

Input reaches a shell. Characters such as `;`, `\|` and `$()` start a second command with the rights of your program.

- **Why the safer version works:** The program is started directly with a list of arguments. No shell reads them, and `--` stops a file name such as `-rf` from being taken as an option.
- **How to check your code:** Search for `shell=True`, `exec`, `system` and `sh -c`. Often you need no command at all: a library function can do the job.

### Path traversal (CWE-22, OWASP A01:2025)

A file name such as `../../etc/passwd` leaves the folder you meant and reads or overwrites another file.

- **Why the safer version works:** The full path is worked out first, and only then compared with the allowed folder. Checking for `..` in the text is easy to get around.
- **How to check your code:** Test with `../`, an absolute path and a symbolic link. Better still, store files under names you generate and keep the original name in the database.

### Unsafe deserialization (CWE-502, OWASP A08:2025)

Some formats can rebuild any object, and run code while doing so. Whoever controls the data controls your program.

- **Why the safer version works:** The safer version reads data only, never types or code, and copies just the fields it expects.
- **How to check your code:** Search for `pickle`, `unserialize`, `ObjectInputStream` and `eval`. Go has no tab here: its standard decoders fill a type that you choose and run no code from the data.

### Broken access control (CWE-639, OWASP A01:2025)

The server checks that you are signed in, but not that the record is yours. Changing a number in the address is enough.

- **Why the safer version works:** The owner is part of the query, and the user's id comes from the session. A missing record and someone else's record give the same answer, so nothing leaks.
- **How to check your code:** Write a test with two users: user A asks for user B's record and must get 404 or 403. Scanners rarely find this; tests and reviews do.

### Predictable random values (CWE-338, OWASP A04:2025)

Ordinary random generators are made for games and simulations. Their next value can be calculated, so a password-reset link can be guessed.

- **Why the safer version works:** The operating system's secure generator can't be predicted, and 128 bits or more can't be guessed by trying.
- **How to check your code:** Search for `random`, `Math.random` and `mt_rand` near the words token, password, session and key. Make tokens expire and work only once.

### Server-side request forgery (SSRF) (CWE-918, OWASP A01:2025)

Your server opens an address chosen by the user. From inside your network it can reach systems that the user can't, such as a cloud metadata service.

- **Why the safer version works:** Only known hosts are allowed, over HTTPS, and redirects are not followed, because a redirect could lead away from the allowed host.
- **How to check your code:** Test with `http://127.0.0.1`, `http://169.254.169.254` and a redirect. If users must enter any address, block private ranges at the network level too, because a name can resolve to an internal address.

### Cross-site scripting (XSS) (CWE-79, OWASP A05:2025)

User text is inserted as HTML, so a script inside it runs in other people's browsers, with their session.

- **Why the safer version works:** Special characters are escaped, so the browser shows the text instead of running it. Modern templates (React, Razor, Twig, `html/template`) do this by default.
- **How to check your code:** Search for `innerHTML`, `dangerouslySetInnerHTML`, `\|safe` and `Html.Raw`. Test with `<b>x</b>`: bold text means a hole. A Content-Security-Policy is a second line of defence.

## 24. Concurrency models compared

| **Model** | **Where you meet it** | **How it works** | **Watch out for** |
| --- | --- | --- | --- |
| Event loop, async/await | JavaScript, TypeScript, Python (asyncio) | One thread switches between tasks each time a task waits. | One long calculation blocks every other task; a forgotten `await`. |
| Operating-system threads | Java, C#, C++, Rust, Ruby | The system runs several threads, on several cores where the language allows it. CPython (standard build) and CRuby run one thread of code at a time. | Race conditions and deadlocks on shared data. Rust rejects data races at compile time. |
| Lightweight threads | Go (goroutines), Java (virtual threads), Kotlin (coroutines) | The runtime spreads thousands of cheap tasks over a few system threads. | Tasks that never end (leaks); shared data still needs protection. |
| Actors | Swift (actors), Erlang, Elixir | Each actor owns its data and handles one message or call at a time. | State can change while an actor waits; queues that grow without a limit. |
| Separate processes | PHP, Python (multiprocessing), Ruby | Each process has its own memory, so nothing is shared by accident. | More memory per worker; data must be copied between processes. |

Work that waits (network, disk) needs concurrency; work that calculates needs parallelism, meaning more processor cores.

## 25. Twelve languages side by side

Versions checked on 1 January 2027. An arrow means "until that version is released".

| **Language** | **Since** | **Typing** | **How it runs** | **Memory** | **Errors** | **Concurrency** |
| --- | --- | --- | --- | --- | --- | --- |
| Python | 1991 | dynamic, strong, optional type hints | bytecode on a virtual machine | reference counting, cycle collector | exceptions | async/await, threads, processes |
| JavaScript | 1995 | dynamic, weak | JIT compilation | garbage collector | exceptions | async/await, workers |
| TypeScript | 2012 | static, structural, inferred | compiled to JavaScript, JIT compilation | garbage collector | exceptions | async/await, workers |
| Java | 1995 | static, nominal | bytecode on a virtual machine, JIT compilation | garbage collector | exceptions | threads, lightweight threads |
| C# | 2000 | static, nominal, inferred | bytecode on a virtual machine, JIT compilation | garbage collector | exceptions | async/await, threads |
| C++ | 1985 | static, nominal | native machine code | manual, RAII and smart pointers | exceptions | threads |
| Go | 2009 | static, structural, inferred | native machine code | garbage collector | returned as values | lightweight threads |
| Rust | 2012 | static, nominal, inferred, null-safe | native machine code | ownership, no collector | returned as values | threads, async/await |
| Kotlin | 2011 | static, nominal, inferred, null-safe | bytecode on a virtual machine, JIT compilation | garbage collector | exceptions | lightweight threads, threads |
| Swift | 2014 | static, nominal, inferred, null-safe | native machine code | reference counting | exceptions | async/await, actors |
| PHP | 1995 | dynamic, weak, optional type hints | bytecode on a virtual machine, JIT compilation | reference counting, cycle collector | exceptions | processes |
| Ruby | 1995 | dynamic, strong | bytecode on a virtual machine, JIT compilation | garbage collector | exceptions | threads, processes |

| **Language** | **Current version** | **Supported until** | **Packages** | **Tests** | **Formatting and linting** |
| --- | --- | --- | --- | --- | --- |
| Python | 3.15.3 | 2031-10 | pip, uv | pytest | Ruff, mypy |
| JavaScript | Node.js 26.15.1 LTS | 2029-04 | npm, pnpm | Vitest, node:test | ESLint, Prettier |
| TypeScript | 7.1.2 | – | npm, pnpm | Vitest, node:test | typescript-eslint, Prettier |
| Java | 27 · LTS 25 | LTS: 2030-09 | Maven, Gradle | JUnit | Spotless, Error Prone |
| C# | .NET 11 · LTS 10 | LTS: 2028-11 | NuGet | xUnit, NUnit | dotnet format, Roslyn |
| C++ | C++23 | – | vcpkg, Conan | GoogleTest, Catch2 | clang-format, clang-tidy |
| Go | 1.27.5 | → Go 1.29 | go mod | go test | gofmt, staticcheck |
| Rust | 1.100.1 | → Rust 1.101 | Cargo | cargo test | rustfmt, Clippy |
| Kotlin | 2.5.0 | 2028-06 | Gradle | kotlin.test, JUnit | ktlint, detekt |
| Swift | 6.4.4 | – | Swift Package Manager | Swift Testing, XCTest | swift-format, SwiftLint |
| PHP | 8.6.1 | 2030-12 | Composer | PHPUnit, Pest | PHP-CS-Fixer, PHPStan |
| Ruby | 4.1.0 | 2030-03 | Bundler | RSpec, Minitest | RuboCop |

## 26. Glossary

- **API:** A set of functions or web addresses through which one program uses another.
- **AST:** Abstract syntax tree: the structure a compiler builds from your source text.
- **Authentication:** Checking who someone is, for example with a password or a passkey.
- **Authorization:** Checking what a signed-in user may do.
- **Bytecode:** Compact instructions for a virtual machine, between source code and machine code.
- **CI/CD:** Automatic building, testing and delivery of every change.
- **Closure:** A function that remembers variables from the place where it was created.
- **Compiler:** A program that translates source code into another form, usually before it runs.
- **CVE:** A public identifier for one specific vulnerability in one product.
- **CWE:** A catalogue of types of weakness. A CVE is a case; a CWE is its kind.
- **Deadlock:** Two tasks wait for each other, and neither can continue.
- **Dependency:** Code written by someone else that your project needs.
- **Exploit:** A working way to take advantage of a vulnerability.
- **Garbage collector:** The part of a runtime that frees memory nobody refers to any more.
- **Generics:** Code that works with many types and still checks them.
- **Idempotent:** Doing it twice has the same effect as doing it once. Safe to retry.
- **Immutable:** Can't be changed after it is created.
- **Interface:** A description of what an object can do, without saying how.
- **JIT:** Just-in-time compilation: hot code becomes machine code while the program runs.
- **Lockfile:** A list of the exact dependency versions, so every build is the same.
- **Mock:** A stand-in for a real component in a test.
- **ORM:** A library that maps database rows to objects.
- **Ownership:** Rust's rule that each value has one owner, and is freed when the owner goes away.
- **Race condition:** The result depends on which task happens to run first.
- **Refactoring:** Changing the structure of code without changing what it does.
- **Regression:** Something that used to work and no longer does.
- **Runtime:** The program and libraries that run your code, such as Node.js or the JVM.
- **Scope:** The part of the code where a name can be used.
- **Side effect:** Anything a function does besides returning a value, such as writing to a file.
- **Technical debt:** Shortcuts in code that make later changes slower.
- **Type inference:** The compiler works out the type, so you don't have to write it.
- **Zero-day:** A vulnerability that is attacked before a fix exists.

---

**Bottom line:** learn one language deeply enough to understand programming fundamentals, then learn additional languages by comparing their type systems, execution models, memory models, concurrency models, tooling and ecosystems. For a QA-oriented path, TypeScript/JavaScript and Python are particularly useful starting points, while Java, C#, Go, Rust and C++ provide valuable exposure to different engineering models. In 2026, add two habits to everything above: verify AI-generated code like code you didn't write, and let data (surveys, commit activity, local job listings) — not hype — guide your language choices.
