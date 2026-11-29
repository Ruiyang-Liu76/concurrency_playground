# Starting point: read CCiA chapters 1–3, but cannot write the code easily by hand

The learner read _C++ Concurrency in Action_ chapters 1–3. At Bloomberg, the learner used `std::mutex` and `std::lock_guard` in production code, but not frequently. The learner is not sure that they can write this code correctly by hand. One year of AI-generated code made their recall weak. The learner did not use `condition_variable` or `std::atomic` in real code.

**Evidence**: The learner gave this information at the start, on 2026-11-28.

**Implications**: Do not assume that the learner knows the material in chapters 1–3. Lessons 1–4 use this material again in hands-on labs (threads, races, mutexes, deadlock). These lessons are recall practice, not new teaching. The new material starts at condition variables (chapter 4). To measure progress, ask: "Can the learner write the code by hand?" Do not ask: "Does the learner recognize the code?"
