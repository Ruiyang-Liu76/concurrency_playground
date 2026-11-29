# Teacher's Notes

## Learner preferences

- **Writing rule (standing, set 2026-11-29): use ASD-STE100 Simplified Technical English** in all chat output and in every file the learner reads (lessons, reference pages, MISSION, RESOURCES, README, quiz text). Main rules: procedural sentences ≤ 20 words and descriptive ≤ 25; one instruction per sentence, in the imperative; active voice; simple tenses only; no -ing forms except technical names; no contractions; articles kept; one meaning per word; paragraphs ≤ 6 sentences; steps as vertical lists; a warning comes before the step it applies to. Technical names (mutex, data race, `seq_cst`) are allowed.
- Wants to be _taught_, not handed answers. Guide with questions and hints, and never write the lab solutions.
- Rule: lab code is **hand-typed without AI or autocomplete**. Recall has eroded from a year of AI-generated code, and interviews are whiteboard / plain-editor. When reviewing, critique their code. Don't rewrite it.
- Time budget: 1–4 h/week. Keep lessons ≤ 45 min with one tangible win each.
- Larger projects should be HFT / hedge-fund flavoured (market data, order books, SPSC pipelines, latency histograms).

## Environment facts (verified 2026-11-28)

- Apple M2, arm64, 4P+4E cores, macOS. Apple clang 21, CMake via Homebrew.
- `-fsanitize=thread` works. `std::jthread` works under `-std=c++20`.
- `sysctl hw.cachelinesize` = 128, but libc++ `std::hardware_destructive_interference_size` = 256. Worth a discussion in the false-sharing lesson.
- Racy `++x` counter: lost updates at -O0, but prints the "correct" total at -O2 (the compiler folds the loop). This is lesson 0001's hook.
- ARM is weakly ordered, so reorderings that x86 (TSO) hides show up here. That's a strength for the memory-model labs. Interview targets are x86, so always contrast the two.
- macOS has no thread affinity pinning and no `perf`. Latency work in Phase 4+ needs x86 Linux.

## Workspace conventions

- `labs/<name>/*.cpp` → executable `<name>` (see root CMakeLists.txt). Presets: debug, release, tsan, asan.
- **Progress feedback loop:** I cannot see the browser. Each lesson has a "Report to your teacher" panel (from `assets/lesson.js`). The learner pastes the Markdown report into the chat. After each report: (1) give feedback in chat, with focus on the wrong quiz choices and the gaps in recall; (2) write a learning record only for real evidence (mastery, misconception, or gap); (3) update `reference/progress.html` when it exists. The learner wants me to know their strengths and weaknesses and guide them interactively.
- Every lesson opens with retrieval questions from _earlier_ lessons (spacing), and ends with an "interview answer" the learner says aloud.
- Glossary (`reference/glossary.html`) has not been started. Add terms only after the learner has used them correctly.
