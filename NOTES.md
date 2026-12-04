# Teacher's Notes

## Learner preferences

- **Writing rule (standing, set 2026-11-29): use ASD-STE100 Simplified Technical English** in all chat output and in every file the learner reads (lessons, reference pages, MISSION, RESOURCES, README, quiz text). Main rules: procedural sentences ≤ 20 words and descriptive ≤ 25; one instruction per sentence, in the imperative; active voice; simple tenses only; no -ing forms except technical names; no contractions; articles kept; one meaning per word; paragraphs ≤ 6 sentences; steps as vertical lists; a warning comes before the step it applies to. Technical names (mutex, data race, `seq_cst`) are allowed.
- **Question style (learned 2026-11-29):** abstract prompts like "Use X to explain Y" do not work for this learner. They answered "what should I do?" and "what is the question?". Give concrete, small, fill-in questions: numbered sub-steps, a timeline table with blanks, answers as a number or a short phrase. Make the questions harder later, when the learner shows mastery.
- Wants to be _taught_, not handed answers. Guide with questions and hints, and never write the lab solutions.
- Rule: lab code is **hand-typed without AI or autocomplete**. Recall has eroded from a year of AI-generated code, and interviews are whiteboard / plain-editor. When reviewing, critique their code. Don't rewrite it.
- Time budget: 1–4 h/week. Keep lessons ≤ 45 min with one tangible win each.
- Larger projects should be HFT / hedge-fund flavoured (market data, order books, SPSC pipelines, latency histograms).

## Resume point (2026-12-04)

Lesson 2 (thread lifetimes) is done. The learner sent the report. Cheat sheet 0002 and LR 0008 are written.
- **Open from Lesson 2:** (1) the three ASan report items (error type, line, function); (2) "two workers with `static total`: what bug?"; (3) DONE: the `static` data race was named, and Step 3 is fixed with `join()` (after a sleep attempt); (4) DONE: `<chrono>` added. (1) DONE: the ASan items are correct. For (c), the learner read the "created by" stack, not the "located in stack ... in frame" line. Lesson 2 has no open items.
- **Next: Lesson 3 (interface races, thread-safe stack).** Warm-up: "happens before" (fill-in), the open items above, and the copy-rule rvalue reason.
- The Lesson 1 cache-line question is still not answered ("how to make it much faster?"). The local mode answered it in practice. Drop it.

## Pacing rule (learned 2026-11-29)

- Lesson 1 was too large for a learner who is new to `std::thread`. It also had detours: the `for` bug, the wrong binary, the TSan misconception. These detours had high value, but no time budget.
- From now on:
  - Keep each lesson to **one lab step plus one concept**.
  - Put a "stop point" in each lesson where the learner can stop with a complete result.
  - At approximately 40 minutes, say so and offer to stop.
  - Put detours in the deferred list, not into the current session.

## Deferred items (add to a future lesson)

- **DONE in Lesson 2 (2026-12-04): std::ref experiment** (deferred by the learner on 2026-11-29, during Lab 1). `void add(long& total, int n)` with `std::thread t(add, total, 5);`. The learner must predict whether it compiles, then try it. Verified on this Mac: it does NOT compile (libc++ static_assert `__is_invocable_v<void (*)(long &, int), long, int>`). Then ask why the standard copies arguments by default (detach + local variables), and when to use `std::ref` or a lambda capture. Put it in Lesson 2 (thread lifetimes), CCiA §2.2.
- **Return values from threads:** the learner asked about them. Output parameter per thread: done in Lab 1 (`results[i]`). Phase 2: `std::async` / `std::future`, and exception propagation.

## Environment facts (verified 2026-11-28)

- Apple M2, arm64, 4P+4E cores, macOS. Apple clang 21, CMake via Homebrew.
- `-fsanitize=thread` works. `std::jthread` works under `-std=c++20`.
- `sysctl hw.cachelinesize` = 128, but libc++ `std::hardware_destructive_interference_size` = 256. Worth a discussion in the false-sharing lesson.
- Racy `++x` counter: lost updates at -O0, but prints the "correct" total at -O2 (the compiler folds the loop). This is lesson 0001's hook.
- ARM is weakly ordered, so reorderings that x86 (TSO) hides show up here. That's a strength for the memory-model labs. Interview targets are x86, so always contrast the two.
- macOS has no thread affinity pinning and no `perf`. Latency work in Phase 4+ needs x86 Linux.

## Workspace conventions

- **End of each session (standing rule, set 2026-11-30):** commit all changes, including the learner's lab code, and push to the remote. Work and push directly on `main` (the learner asked for this on 2026-12-04). The old `course-setup` branch is merged. Do this without asking.
- **`PITFALLS.md` (standing rule):** after each session, add each coding error, wrong answer, and process mistake. Each item has the date, the lesson, what the learner did, the correct rule, and a status (Fixed / Check again / Open). When a later check shows mastery, update the status. Start each lesson with the "Check again" items, as spaced recall.
- **Cheat sheets (standing rule):** each lesson has a cheat sheet in `cheatsheets/NNNN-<slug>.md`. It is the compressed summary of the lesson, with the learner's own numbers and a self-test with hidden answers. Write it at the end of the lesson, from what actually occurred. Each lesson HTML has a "Cheat sheet" section that links to it.
- **Format:** the learner reads on GitHub. Lessons stay HTML because they are interactive. All other human-read docs (reference, cheat sheets, pitfalls) are Markdown.

- `labs/<name>/*.cpp` → executable `<name>` (see root CMakeLists.txt). Presets: debug, release, tsan, asan.
- **Progress feedback loop:** I cannot see the browser. Each lesson has a "Report to your teacher" panel (from `assets/lesson.js`). The learner pastes the Markdown report into the chat. After each report: (1) give feedback in chat, with focus on the wrong quiz choices and the gaps in recall; (2) write a learning record only for real evidence (mastery, misconception, or gap); (3) update `reference/progress.html` when it exists. The learner wants me to know their strengths and weaknesses and guide them interactively.
- Every lesson opens with retrieval questions from _earlier_ lessons (spacing), and ends with an "interview answer" the learner says aloud.
- Glossary (`reference/glossary.html`) has not been started. Add terms only after the learner has used them correctly.
