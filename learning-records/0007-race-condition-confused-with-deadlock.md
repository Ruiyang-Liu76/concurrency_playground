# Interview answer: data race is mostly correct, but "race condition" was confused with deadlock

On 2026-11-30, the learner said the Lesson 1 interview answer aloud.

**Correct:**

- Data race examples: two threads write the same global; one thread writes while a different thread reads.
- TSan finds data races.

**Missing from the data race definition:**

- "no synchronization / no happens-before"
- "at least one access is not atomic"
- **"it is undefined behavior"**: the learner described only a stale value as the result.

**Misconceptions:**

1. **"A deadlock is an example of a race condition."** This is wrong. A race condition is a correctness bug where the result depends on the interleave, for example check-then-act: `if (!s.empty()) s.pop();` with internal locks. A deadlock is a different class of bug (liveness: no progress). Also, their example ("A never releases the lock") is a missing unlock, not a timing bug.
2. **"TSan reports race conditions too."** TSan finds data races, and it can also report lock-order inversions. It does not find logic race conditions in general. Those need design review, interfaces that combine check and act, and stress tests.
3. The learner used "data race" and "race condition" as the same term inside one sentence.

**Delivery:** Long, with hedges ("I'm not 100% sure", "I guess"), and no structure.

**Implications:**

- Lesson 2 must start with a retry of this answer (spaced). Use the structure: definition → example → how to find it.
- Lesson 3 (interface races, thread-safe stack) teaches race conditions directly. Connect the lesson to this misconception there.
- Lesson 4 (deadlock) must say explicitly that deadlock is a liveness bug, not a race condition.
