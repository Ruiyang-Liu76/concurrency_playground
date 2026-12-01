# Can read simple asm and a TSan report, but thought that TSan prevents the race

**Mastered (Lab 1, 2026-11-29):**
- The learner read the -O3 asm of `increment()`. They found one `ldr`, one `str`, and no loop, and concluded that the compiler skipped the 1,000,000 iterations.
- The learner read a TSan report correctly: both accesses on line 12, the threads, and the global `counter`.
- The learner stated that the program is not correct, also with the correct output.

**Misconception:** In the TSan build, the learner got `actual = 1,000,000` and said: "Whenever TSan detects a data race, it stops one thread from writing, so it is like single-threaded."

This is wrong. TSan only observes and reports; it never serializes or blocks accesses. Verified on this Mac:
- TSan runs give multiples of 1,000,000 (1M, 2M, 3M), because each thread does a single folded `+= 1,000,000`.
- With `TSAN_OPTIONS=report_bugs=0`, the result is exactly 4,000,000.
- Thus, the slow printing of the report, between the `ldr` of a thread and its `str`, widens the window and causes whole-thread losses.

**Also:** The learner did not finish the constant arithmetic (244 × 4096 + 576 = 1,000,000). They read "lsl #12" as "it multiplies".

**Implications:** Teach the rule "tools observe, they do not change semantics" again when we use other tools (ASan, perf). Give the learner the `report_bugs=0` experiment to discover this.
