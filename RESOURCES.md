# C++ Concurrency Resources

## Knowledge

### Main sources

- [Book: _C++ Concurrency in Action_, 2nd ed., Anthony Williams (Manning, 2019)](https://www.manning.com/books/c-plus-plus-concurrency-in-action-second-edition)
  The main book of this course. It covers C++17. The author is a member of the BSI C++ panel and wrote just::thread. Use it for: all topics up to lock-free data structures (chapters 1–7), and thread pools (chapter 9).
- [Reference: cppreference: Memory model](https://en.cppreference.com/w/cpp/language/memory_model) and [std::memory_order](https://en.cppreference.com/w/cpp/atomic/memory_order)
  The exact definitions of data race, happens-before, and each memory order. Use it for: questions of the type "Is this undefined behavior?"

### Memory model and atomics (the most important topic in HFT interviews)

- [Talk: Herb Sutter, "atomic<> Weapons: The C++ Memory Model and Modern Hardware" (C++ and Beyond 2012, 2 parts)](https://herbsutter.com/2013/02/11/atomic-weapons-the-c-memory-model-and-modern-hardware/)
  The standard explanation of acquire/release and seq_cst, and how they connect to hardware. Use it for: Phase 3. Watch it again before interviews.
- [Talk: Fedor Pikus, "C++ atomics, from basic to advanced. What do they really do?" (CppCon 2017)](https://isocpp.org/blog/2018/08/cppcon-2017-cpp-atomics-from-basic-to-advanced.-what-do-they-really-do-fedo)
  The cost of atomics, and how to measure it. Use it for: atomics performance, compare_exchange, lock-free compared with wait-free.
- [Blog: Jeff Preshing, "Memory Reordering Caught in the Act"](https://preshing.com/20120515/memory-reordering-caught-in-the-act) and [Acquire and Release Semantics](https://preshing.com/20120913/acquire-and-release-semantics/)
  Clear articles with experiments. Use them for: the litmus labs in Phase 3, where you see reorders on real hardware.
- [Book: _Rust Atomics and Locks_, Mara Bos (O'Reilly, 2023)](https://mara.nl/atomics/)
  Rust uses the same memory model as C++. This book explains the memory model more clearly than most C++ books. The examples are in Rust. Use it for: a second explanation of happens-before (chapter 3), and locks made from atomics (chapters 4–6).

### Low latency and HFT

- [Talk: Carl Cook (Optiver), "When a Microsecond Is an Eternity: High Performance Trading Systems in C++" (CppCon 2017)](https://isocpp.org/blog/2018/09/cppcon-2017-when-a-microsecond-is-an-eternity-high-performance-trading-syst)
  How engineers make the hot path of a trading system fast: warm caches, no allocation, isolated cores. Use it for: the HFT approach, Phases 4–6.
- [Talk: David Gross (Optiver), "When Nanoseconds Matter: Ultrafast Trading Systems in C++" (CppCon 2024 keynote)](https://cppcon.org/2024-keynote-david-gross/)
  Concurrent data structures (SPSC queues, seqlocks) and order book design, from an engineer at a trading firm. Use it for: Phases 5–6 and the capstone design.
- [Code: Erik Rigtorp, SPSCQueue](https://github.com/rigtorp/SPSCQueue)
  A small, well-known SPSC ring buffer, of production quality. Use it for: a comparison with _your_ code. Read it only **after** you write your own version.

### Deep reference (read only the parts that you need)

- [Book: Paul McKenney, _Is Parallel Programming Hard, And, If So, What Can You Do About It?_ (free)](https://www.kernel.org/pub/linux/kernel/people/paulmck/perfbook/perfbook.html)
  Hardware details about caches, memory barriers, and RCU. The author is a Linux kernel maintainer. Use it for: questions of the type "Why does the hardware do this?"

### Tools

- [Docs: Clang ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)
  A tool that finds data races at run time. Build with `-fsanitize=thread`. Use it for: all labs.
- [Tool: Compiler Explorer (godbolt.org)](https://godbolt.org)
  Shows the assembly that the compiler makes for atomics on x86 and on ARM. Use it for: Phases 3–4.

## Wisdom (Communities)

- [Cpplang Slack (C++ Alliance)](https://cppalliance.org/slack/). Channels: `#learn`, `#general`, and `#concurrency` if it exists.
  A large C++ community with good moderators. Some members are on the C++ standard committee. Use it for: questions of the type "Is this code correct?"
- [r/cpp](https://www.reddit.com/r/cpp/) and [r/cpp_questions](https://www.reddit.com/r/cpp_questions/)
  r/cpp is for news and discussion. r/cpp_questions is for help. Use them for: a review of your SPSC queue or your seqlock.
- [r/quant](https://www.reddit.com/r/quant/) and [r/cscareerquestions](https://www.reddit.com/r/cscareerquestions/)
  Use them for: reports about the interview process at HFT firms and hedge funds. Some reports are not reliable, so be careful.

## Gaps

- There is no single, reliable list of _real_ HFT concurrency interview questions. Use reports from people who did the interviews. Make sure that the answers agree with the Knowledge sources.
- macOS does not have the Linux tools `perf`, `taskset`, and `isolcpus`. Phase 4 and later phases need an x86 Linux machine (cloud VM). Add a guide in Phase 4.
