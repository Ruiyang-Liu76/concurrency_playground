# Lesson 2: the copy rule and the dangling reference after detach

On 2026-12-04, the learner did Lesson 2 (thread lifetimes).

**Fixed from Lesson 1 (correct after a gap of 4 days):**

- "A data race is undefined behavior."
- The check-then-act example of a race condition.
- "A deadlock is not a race condition. It stops the program." (The learner did not use the word "liveness".)
- "TSan finds data races. Use stress tests or design review for race conditions."
- `std::thread` is move-only: `emplace_back(std::move(t))`.

**Still weak:**

- **"happens before".** The learner wrote "not synced" for "not atomic", and "there is atomic relation" for "no happens-before relation". After a hint, the learner wrote "must sync to". The term "happens before" is not yet in active vocabulary. Check it again at the start of Lesson 3. Phase 3 teaches it fully.
- **Header includes.** The learner used `std::chrono` without `<chrono>`. This is the second time (`<vector>` in Lesson 1).

**Predictions (both wrong, both useful):**

- Predicted that `std::thread t(add, total, 5)` with `long&` compiles and prints 0. The learner understood "copy", but not that the copy is an rvalue that a `long&` cannot bind to.
- Predicted that the dangling worker prints 5. It printed garbage with no crash.

**Mastery shown:** 4/4 quiz first choices correct. The recall "because the thread can live longer than the arguments" was correct before the model answer.

**Design choice to discuss:** The learner fixed Step 3 with `static long total`, not with `join` or `jthread`. In the interview answer, the learner also gave "make it a global variable". This fixes the lifetime but makes shared state. A question about two workers is open.

**Interview answer:** Better structure than Lesson 1 (how → danger → fix). Missing: why the copy is the default, the undefined-behavior result, ASan, and exception safety. Many fillers ("basically", "actually").

**Open at the end of the session:** the three ASan report items (error type, line, function), and the `static` question.

**Implications:**

- Lesson 3 (interface races) warm-up: "happens before", the `static` trade-off, and the rvalue reason for the `std::ref` error.
- The learner prefers to fix a lifetime by making the object live longer (static/global), not by ordering the lifetimes. Watch for this in Phase 2 (thread pools, shutdown) and Phase 5 (memory reclamation).

**Update, later on 2026-12-04:**

- Named the `static` problem correctly: one shared variable, so two workers make a data race.
- First tried a 300 ms sleep as the Step 3 fix. Predicted that a 400 ms worker delay makes the worker not run (wrong: it runs, and ASan reports). Then fixed it with `t.join()`. ASan is clean.
- ASan report: error type, access line, and function are all correct. For the owner function, the learner read the "Thread T1 created by" stack, not the "located in stack of thread T0 ... in frame" line. Explained the difference. Check it again in a later ASan lab.
