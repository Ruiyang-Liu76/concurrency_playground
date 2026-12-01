# Lab 1 complete: thread basics, move-only threads, and the cost of sharing

The learner finished all four modes of Lab 1 on 2026-11-30. All modes are TSan-clean and give the correct total.

**Mastered, with evidence:**

- The mutex fix: the learner moved the `lock_guard` inside the loop and predicted "more than 1000× slower" correctly (87 ms, ≈22 ns per increment).
- Passing an argument to a thread: `std::thread t(lambda, i)` (method A).
- `std::thread` is move-only: `emplace_back(std::move(t))`. The learner called this a "big big lesson", so expect good retention, but check it again in Lesson 2.
- The local mode is ≈700× faster than atomic (≈100 µs compared with ≈70 ms). The learner predicted 100×.

**Misconceptions corrected:**

- **"Local" meant local to `main`.** The learner's first local version had one atomic captured by reference in all threads, so it was the same as the atomic mode. The correct meaning: a variable that belongs to one thread. Learn from this: "local", "private", and "shared" must refer to which threads can access the object, not to the scope.
- **The lock_guard was outside the loop.** The result was correct but serial. The learner now knows the term "lock granularity".
- **The atomic mode is not much faster than the mutex** (≈1.5×). The learner first thought "threads won't sleep". The real reason: both pay for cache-line movement. The learner saw `ldaddal` and that the loop stays in the code.

**Not done:** The learner did not answer "how can you make it much faster if cache-line movement is the largest cost?" before the local mode showed the answer. The interview answer from Lesson 1 is still open.

**Caveat for later:** In the local mode, the compiler folds the loop. Thus, ≈100 µs is mostly thread start time. Use this in Phase 4 (benchmarks): "What does your timer actually measure?"
