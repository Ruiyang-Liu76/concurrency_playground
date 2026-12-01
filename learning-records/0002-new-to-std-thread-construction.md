# The learner has not written std::thread code before

In Lesson 1, the learner said: "I'm super new about how to construct a thread and use them." Their first program had the three parts of each `for` header in the wrong sequence (`for (init; ++i; i < N)`). Thus, `main` made threads without a limit until the OS refused, and the program stopped with `system_error: thread constructor failed: Resource temporarily unavailable`.

**Evidence**: `labs/01-race/main.cpp`, 2026-11-29. The compiler gave a `-Wunused-comparison` warning on each `for` line, but the learner did not use the warnings.

**Implications**:
- Lesson 2 (thread lifetimes) must start with the basics of std::thread: how to construct a thread, pass a function, keep threads in a vector, and join them.
- Teach the habit of reading the compiler warnings before the program runs. Think about `-Werror` for the labs.
- The `for` error was a syntax slip from lost fluency, not a concurrency misconception. Watch for more slips of this type. Hand-writing practice is the fix.
