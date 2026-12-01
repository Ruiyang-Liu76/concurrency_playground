# Misconception: store adds a delta, and the register follows memory

In Lab 1 (2026-11-29), the learner answered a timeline exercise about a read-modify-write that is not atomic. Their answers showed two wrong beliefs:

1. **`str` adds a change to memory.** For example, they said each thread writes "+1000000". The truth: `str` replaces the value in memory with the full value in the register.
2. **The register follows changes in memory.** They said B's register "might read 0", and C writes "0". The truth: `ldr` takes one snapshot, and a different thread's write never changes this register.

They also calculated "lost" as the actual result, not as correct − actual. And they said the late thread (B) lost its increment, but the lost increment belongs to the thread that B overwrote (C).

Correct: 1a (one thread adds 1,000,000) and 1d (losses come in whole 1,000,000 units, because each thread does one folded add).

**Evidence**: Chat answers 1b, 1c, 3a–3d.

**Correction (same session)**: After an explanation of the two rules, the learner filled a 6-step register/memory table (X, Y, counter = 5) with no errors. The model is now in place, but this shows only fluency. Check it again after a time gap.

**Spaced recall (2026-11-30, one day later)**:

- Correct: "str writes the register value from ldr."
- Gap: the learner explained the 0 loss at -O3 as "they all read 0, so they all add 1M, so no lost". If all threads read 0, then 3M is lost. The rule is in place for one thread, but the learner does not yet apply it across several threads. The real reason for 0 loss: each thread finishes its single ldr/add/str before the next thread starts, so each thread reads the previous result.

**Implications**:

- Lost updates make sense only with the "private snapshot + store replaces" model. Without this model, the memory model, CAS loops, and ABA in later phases will not make sense.
- Check the model again, with small numbers, before Lesson 2. Use it again at the start of Phase 3 (atomics) as spaced recall.
- An interactive interleave simulator (step threads, see registers vs. memory) would help this learner. Build it as a reusable component in `assets/`.
