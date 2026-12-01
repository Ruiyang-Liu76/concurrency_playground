# Cheat sheet 0001: Your first data race

Lesson: [0001-your-first-data-race.html](../lessons/0001-your-first-data-race.html) · Lab: [`labs/01-race/main.cpp`](../labs/01-race/main.cpp) · Finished: 2026-11-30

## 1. Data race: the definition

A program has a **data race** if all these conditions are true ([cppreference](https://en.cppreference.com/w/cpp/language/memory_model)):

1. Two accesses to the **same memory location** occur in different threads.
2. At least one access is a **write**.
3. At least one access is **not atomic**.
4. There is **no happens-before** relation between them (no synchronization).

A data race is **undefined behavior**. The compiler assumes that a data race never occurs, and it optimizes on this assumption.

## 2. Data race compared with race condition

| | Data race | Race condition |
| --- | --- | --- |
| What | Conflicting accesses without synchronization | The result depends on the timing of threads |
| Defined by | The C++ standard | Program logic |
| Effect | Undefined behavior | A wrong result (the program continues) |
| Example | Two threads do `++counter` on a plain `long` | `if (!s.empty()) s.pop();` where each call locks internally |
| How to find | ThreadSanitizer | Design review, check-and-act in one operation, stress tests |

**A deadlock is not a race condition.** A deadlock stops the threads forever (no progress). A race condition gives a wrong result.

## 3. Why `++counter` loses updates

`++counter` on a plain variable is three instructions on ARM: `ldr` (load), `add`, `str` (store).

- **Rule 1:** `ldr` copies memory into a **private** register. After that, the register never sees changes from other threads.
- **Rule 2:** `str` **replaces** the value in memory with the register value. It does not add a difference.
- **The thread whose value is overwritten** is the thread that loses its increment. One late store can erase thousands of increments.

```text
memory = 5
X: ldr → X.reg = 5
Y: ldr → Y.reg = 5
Y: add, str → memory = 6
X: add, str → memory = 6   ← Y's increment is lost. Correct value: 7.
```

## 4. What the optimizer does

- At `-O3`, the compiler changed the racy loop to **one** `ldr`, one `add 1,000,000`, and one `str`. No loop.
- Each thread finishes before the next thread starts, so the output was correct. **The data race is still there.** Correct output proves nothing.
- An atomic loop is **not** folded: the compiler emits `ldaddal` (atomic load + add + store in one instruction) 1,000,000 times.

## 5. Thread basics

```cpp
std::thread t(f);              // starts immediately and runs f()
std::thread t(f, a, b);        // runs f(a, b). The arguments are COPIED into the thread.
t.join();                      // wait until f returns
```

- Before a `std::thread` object is destroyed, call `join()` or `detach()`. If you do not, the program calls `std::terminate()`. `std::jthread` (C++20) joins automatically.
- `std::thread` is **move-only**:
  - `vec.emplace_back(std::move(t));` is correct.
  - `vec.emplace_back(t);` does not compile.
  - Shorter: `vec.emplace_back(f, i);` constructs the thread inside the vector.
- `std::thread` discards the return value of the function. To get a result, give each thread its **own** output place, for example `results[i]`.
- A lambda that needs a loop index: capture it **by value** (`[i]`) or pass it as an argument (`std::thread(f, i)`). Do not use `[&i]`.
- **Deferred experiment (Lesson 2):** a reference parameter and `std::ref`. Do not look it up before the experiment.

## 6. Mutex basics

```cpp
std::lock_guard<std::mutex> lk(m);   // lock until the end of the scope. Always give the guard a name.
```

- **Lock granularity:** a lock around the whole loop is correct but **serial**. A lock around each increment allows parallel threads, but they compete for the lock millions of times.
- The question an interviewer asks: "Your code is thread-safe. Is it actually parallel?"

## 7. Your measurements (M2, 4 threads × 1,000,000, release build)

| Mode | Time | Per increment | Correct? |
| --- | --- | --- | --- |
| `racy` | ~60 µs | (loop folded) | No: undefined behavior |
| `mutex` (lock in loop) | ~87–113 ms | ~22–27 ns | Yes |
| `atomic` | ~67–75 ms | ~17 ns | Yes |
| `local` (one private counter for each thread) | ~100 µs | (loop folded; mostly thread start time) | Yes |

- **Why atomic is only ~1.5× faster than mutex:** both must move the cache line that holds the counter between cores (cache-line ping-pong). This movement is the largest cost.
- **Why local is ~700× faster:** no shared writes, so there is nothing to coordinate.

**HFT rule:** the fastest synchronization is the synchronization that your design removes. Give each item of data a single writer.

## 8. Tools

- `cmake --build --preset tsan && ./build/tsan/01-race <mode>` proves that there is no data race.
- TSan **observes**. It does not fix or block anything. Its reports change the timing.
- Make sure that you run the binary that you built (`build/release/` compared with `build/debug/`).
- Read the compiler warnings before you run the program.

## 9. Interview answer template (60 seconds)

> **Data race:** definition (same location, a write, no synchronization) → it is undefined behavior → example: `++counter` from two threads → find it with TSan.
>
> **Race condition:** the result depends on the timing, also when each access is locked → example: `if (!s.empty()) s.pop();` → find it with design review, combined check-and-act interfaces such as `try_pop()`, and stress tests.

Do not use hedges ("I guess", "I'm not sure"). Say each part in one or two sentences.

## 10. Quick self-test

Cover the answers. Answer from memory.

1. What are the four conditions of a data race?
2. Why did the racy program give the correct total at `-O3`?
3. Thread X reads 5, then Y writes 6, then X writes. What does X write, and whose increment is lost?
4. Why does `vec.emplace_back(t);` not compile when `t` is a `std::thread`?
5. Is a deadlock a race condition?

<details>
<summary>Answers</summary>

1. Two accesses to the same memory location in different threads; at least one write; at least one not atomic; no happens-before relation.
2. The compiler folded the loop into one load, add, and store, so the threads did not overlap. It is still undefined behavior.
3. X writes 6 (its register value). Y's increment is lost.
4. `std::thread` is move-only. Use `std::move(t)`.
5. No. A deadlock stops progress. A race condition gives a wrong result.

</details>
