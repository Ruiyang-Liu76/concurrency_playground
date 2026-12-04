# My pitfalls

A record of my coding errors, wrong answers, and process mistakes. The teacher adds to this file after each session.

**How to use this file:** Before each lesson, read the items with the status **Check again**. Try to give the correct rule from memory, then read it.

Status values:

- **Fixed**: I showed the correct rule later, after a time gap.
- **Check again**: corrected in the same session only, or not yet checked after a gap.
- **Open**: not yet corrected.

---

## Coding errors

| Date | Lesson | What I did | Correct rule | Status |
| --- | --- | --- | --- | --- |
| 2026-11-29 | 1 | Wrote `for (auto i=0; ++i; i < N)`. The condition and the step were in the wrong order. `main` made threads without a limit until the OS refused (`system_error: Resource temporarily unavailable`). | `for (init; condition; step)`. Read the compiler warnings first: `-Wunused-comparison` showed this bug before the program ran. | Fixed |
| 2026-11-29 | 1 | Joined with an index that started at 1, which skipped `vec[0]`. Forgot `#include <vector>`. Wrote the fixed number `4000000` in the output. | Start loops at 0. Include each header that you use. Calculate expected values from the constants. | Fixed |
| 2026-11-29 | 1 | Put the `lock_guard` **outside** the loop. The result was correct, but the threads ran one after the other. | Lock granularity: a lock around the whole loop makes the work serial. Ask: "Is it actually parallel?" | Check again |
| 2026-11-30 | 1 | "Local" mode: declared one `std::atomic` in `main` and captured it by reference in all threads. This was the same as the atomic mode. | "Local" means that the variable belongs to **one thread**. Declare it inside the thread's function. Give each thread its own output place (`results[i]`). | Check again |
| 2026-11-30 | 1 | The lambda had a parameter `int index`, but the thread constructor gave no argument (`static assertion failed: __is_invocable_v`). | Give the argument after the function: `std::thread t(f, i)`, or capture by value: `[i]`. | Check again |
| 2026-11-30 | 1 | `vec.emplace_back(t)` with a named `std::thread t`. Error: `no matching function for call to '__construct_at'`. | `std::thread` is move-only. Use `std::move(t)`, or `vec.emplace_back(f, i)`. | Fixed (correct on 2026-12-04) |
| 2026-12-04 | 2 | Printed `total` in `start_worker()` directly after `detach()`. (The lesson text was not clear.) | The result of a thread is ready only after `join()`. A read before that is a data race, and it shows the old value. | Check again |
| 2026-12-04 | 2 | Used `std::chrono` without `#include <chrono>` (it compiled through `<thread>`). Same error as `<vector>` in Lesson 1. | Include each header that you use. Do not depend on indirect includes. | Check again (added on 2026-12-04) |
| 2026-12-04 | 2 | Fixed the dangling reference with a 300 ms sleep in `start_worker()` after `detach()`. ASan gave no report, by timing only. | A sleep changes the timing, but it never gives an order. Under load, the thread can be later than any sleep. Use `join()` or `std::jthread`. Also predicted that with a 400 ms worker delay, the worker does not run. It runs, and ASan reports stack-use-after-return. | Check again (fixed with `join()` on 2026-12-04) |
| 2026-12-04 | 2 | Fixed the dangling reference with `static long total`. | It fixes the lifetime, but all calls share one variable. Two workers then have a data race. Fix the lifetime order instead: `join()` or `std::jthread`. | Check again (learner named the data race on 2026-12-04) |

## Wrong answers and misconceptions

| Date | Lesson | What I said | Correct idea | Status |
| --- | --- | --- | --- | --- |
| 2026-11-29 | 1 | "62% lost, so 2/3 of the time there is an overlap." | One overlap can lose 1 increment or thousands. The loss percentage does not give the overlap rate. | Check again |
| 2026-11-29 | 1 | "TSan stops one thread from writing, so it is like single-threaded." | TSan only observes and reports. Its slow reports change the timing, which caused the losses. | Fixed (correct on 2026-11-30) |
| 2026-11-29 | 1 | "The release build is fast because the optimizer makes it multi-threaded, with data race prevention." | The optimizer never adds threads or locks. The release build does **less work**: it folded the loop. | Check again (2026-12-04: partly correct, "read and do the counting in one action") |
| 2026-11-29 | 1 | `str` writes "+1000000", and a register "might read 0" after a different thread writes. | `ldr` takes a private snapshot. `str` **replaces** memory with the register value. | Fixed (correct on 2026-11-30) |
| 2026-11-29 | 1 | "The thread that writes last loses its increment." | The thread whose value is **overwritten** loses its increment. | Check again |
| 2026-11-30 | 1 | "At -O3, all threads read 0 and all add 1M, so nothing is lost." | If all read 0, then 3M is lost. Each thread finished before the next thread started, so each thread read the previous result. | Check again |
| 2026-11-30 | 1 | "Atomic is faster because threads do not sleep." | Partly correct. Both atomic and mutex must move the cache line between cores, which is the largest cost. Atomic is only ~1.5× faster. | Check again |
| 2026-11-30 | 1 | Interview: "A deadlock is an example of a race condition." | A deadlock is a liveness bug (no progress). A race condition gives a wrong result that depends on the timing. Example: `if (!s.empty()) s.pop();` | Fixed (correct on 2026-12-04) |
| 2026-11-30 | 1 | Interview: "TSan reports race conditions too." | TSan finds data races. Logic race conditions need design review and stress tests. | Fixed (correct on 2026-12-04) |
| 2026-11-30 | 1 | Interview: described a data race only as "reads a stale value". | A data race is **undefined behavior**. Any result is possible, as the folded loop showed. | Fixed (correct on 2026-12-04) |
| 2026-12-04 | 2 | Data race definition: "at least one access is not synced, and there is atomic relation". After a hint: "must sync to". | The conditions are "not **atomic**" and "**no happens-before** relation". An unlock _synchronizes with_ a later lock, and thus the earlier operations _happen before_ the later operations. | Check again |
| 2026-12-04 | 2 | Predicted that `std::thread t(add, total, 5)` with `long&` compiles and prints 0. | It does not compile. The thread copies the argument and gives it as an rvalue. A `long&` cannot bind to an rvalue. Use `std::ref`. | Check again |
| 2026-12-04 | 2 | Predicted that the detached worker with a destroyed `total` prints 5. | It printed garbage (`6156117821`) with no crash. Use after destruction is undefined behavior, and it is silent. | Check again |

## Process mistakes

| Date | Lesson | What I did | Correct rule | Status |
| --- | --- | --- | --- | --- |
| 2026-11-29 | 1 | Built the release preset, but ran the debug binary. I concluded that "optimization does not help". | Make sure that the binary path agrees with the preset. Check which binary, which flags, which machine. | Check again |
| 2026-11-29 | 1 | Ran a command before I wrote a prediction. | Write the prediction first. | Check again |
| 2026-11-30 | 1 | Compared atomic and mutex with one run each. | Run each measurement three times or more. | Check again |
