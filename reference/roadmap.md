# Course map: from `lock_guard` to lock-free

A 12-month plan with hands-on labs. The goal: pass the C++ concurrency interviews at HFT firms and hedge funds.

| Item | Value |
| --- | --- |
| Time | 2.5 h per week |
| Session length | 40 min maximum, with a stop point in each lesson |
| Period | Dec 2026 → late 2027 |
| Book | _C++ Concurrency in Action_, 2nd ed. (CCiA) |

Each phase gives you the words and skills that the next phase needs. The weeks are approximate. The speed depends on the code that you can **write by hand**, not on the pages that you read. The lesson topics can change. Your learning records control these changes.

## The three rules of this course

1. **Type all lab code by hand.** Do not use AI, Copilot, or copy and paste. In an interview, you have only an empty editor and a clock.
2. **Predict the result before you run the code.** Write your guess first. A wrong guess that you then understand teaches you more than ten correct outputs.
3. **Prove correctness with a tool.** Run all concurrent labs with ThreadSanitizer. Correct output does not prove correct code.

## Progress

| Lesson | Status | Cheat sheet |
| --- | --- | --- |
| 1. Your first data race | Done (2026-11-30). Interview answer: retry at the start of Lesson 2. | [0001](../cheatsheets/0001-your-first-data-race.md) |
| 2. Thread lifetimes | Done (2026-12-04). Step 3 fixed with `join()`. The ASan report answers are open. | [0002](../cheatsheets/0002-thread-lifetimes.md) |

My mistakes and wrong answers are in [PITFALLS.md](../PITFALLS.md).

---

## Phase 1 · weeks 1–5 · Threads, races and mutexes, by hand

Book: CCiA chapters 1–3. Read them again during the labs.

- **L1** [Your first data race](../lessons/0001-your-first-data-race.html): TSan, `-O0` compared with `-O3`, and three fixes with measured times.
- **L2** [Thread lifetimes](../lessons/0002-thread-lifetimes.html): join and detach, references to destroyed objects, `std::ref`, `jthread`, exceptions. Break the code on purpose, then let ASan find the bug.
- **L3** Interface races: why `top()` + `pop()` is not safe, also with a mutex. Write a thread-safe stack by hand.
- **L4** Deadlock: make a deadlock with bank transfers. Fix it with a lock order, with `std::scoped_lock`, and with a hierarchical mutex.
- **Test** Write a thread-safe stack in an empty file in 15 minutes. Then explain aloud the difference between a data race and a race condition.

## Phase 2 · weeks 6–11 · Coordination between threads

Book: CCiA chapter 4, chapter 6, §9.1.

- **Lab** `condition_variable`: see a lost wakeup and a spurious wakeup occur. Write an odd/even "ping-pong" printer. This is a classic interview question.
- **Lab** A bounded blocking queue with two condition variables and a clean shutdown.
- **Lab** `future`, `promise`, `packaged_task`, `async`. Send exceptions from one thread to a different thread.
- **Lab** A thread pool with a fixed number of workers. It uses your queue and returns futures.
- **Practice** Mixed puzzles: print in order, readers and writers with `shared_mutex`, `latch`, `barrier`, `counting_semaphore`.
- **Project A: Trade capture pipeline.** This project connects to your work at Bloomberg. Parser threads send trades through a blocking queue to a position aggregator for each book. Measure the throughput when you add threads.
- **Test** Write a bounded blocking queue and a thread pool in an empty file in 30 minutes.

## Phase 3 · weeks 12–21 · The memory model and atomics

This is the most important topic in HFT interviews. Book: CCiA chapter 5. Also: Sutter "atomic<> Weapons", and Preshing.

Your M2 has an ARM CPU. ARM has a _weak_ memory order. Thus, some reorders that x86 hides are visible on your laptop. This makes your laptop a very good tool for this phase.

- **Lab** `std::atomic` basics and `is_lock_free`. Compare the assembly for x86 and ARM in Compiler Explorer.
- **Lab** See reorders on your own CPU. Run the "message passing" and "store buffer" litmus tests millions of times.
- **Lab** happens-before, synchronizes-with, acquire and release. Publish data safely through a flag.
- **Lab** `seq_cst` compared with `acq_rel`: when you must have one total order.
- **Lab** `relaxed`, release sequences, and fences.
- **Lab** `compare_exchange`: weak and strong. Write a spinlock (TAS → TTAS → backoff). Compare its speed with `std::mutex`.
- **Practice** Find the memory-order bug: mixed code examples, with a time limit.
- **Test** Use an empty page. Explain why a flag publish needs release and acquire. Explain when `seq_cst` is necessary. Write a TTAS spinlock by hand.

## Phase 4 · weeks 22–27 · Hardware and honest measurement

Book: CCiA chapter 8. Also: McKenney chapter 3, Pikus, Cook.

- **Lab** Correct benchmarks: Google Benchmark, warm-up, `DoNotOptimize`. Use percentiles, not averages.
- **Lab** Cache coherence (MESI) and cache-line ping-pong. Increase the threads on one shared counter from 1 to 8, and draw the curve.
- **Lab** False sharing: `alignas` and padding. Why your M2 gives 128 bytes, libc++ gives 256, and x86 uses 64.
- **Lab** Get an x86 Linux machine (cloud VM). Pin threads to cores, use `perf stat`, and compare the results with the M2.
- **Test** Predict the curve for a shared atomic counter before you measure it. Then explain the curve.

## Phase 5 · weeks 28–37 · Lock-free data structures

Book: CCiA chapter 7. Also: Gross (CppCon 2024), Rigtorp.

- **Lab** **SPSC ring buffer.** This is the most frequent concurrency question in HFT interviews. Version 1: correct. Version 2: the minimum memory orders. Version 3: cached indices and padding. Measure each version. After that, compare your code with the Rigtorp code.
- **Lab** **Seqlock.** Publish a top-of-book snapshot to many readers. Learn why this is difficult in the C++ memory model.
- **Lab** The Treiber lock-free stack. Make the ABA problem occur.
- **Lab** Memory reclamation: why you cannot simply use `delete`. Hazard pointers, epochs, and split reference counts.
- **Lab** A bounded MPMC queue (with Vyukov sequence numbers).
- **Lab** Lock-free compared with wait-free. When _not_ to use lock-free code.
- **Test** In an empty file, write an SPSC queue in 20 minutes. Give the reason for each memory order. Then write a seqlock in 15 minutes.

## Phase 6 · weeks 38–46 · Capstone: a small low-latency trading pipeline

This project connects all the parts that you wrote into one system. You can then talk about this system in all your interviews.

```text
replayer ──SPSC──▶ feed handler ──SPSC──▶ order book ──seqlock──▶ strategy ──SPSC──▶ order gateway (sim)
 (ITCH-like                (decode)           (L2 levels,                (reads TOB,
  add/modify/                                  top-of-book)               sends orders)
  cancel/trade)             └──────────── async logger (SPSC + background thread) ────────────┘
```

- **Build** Add timestamps at each step and a latency histogram (p50, p99, p99.9). Pin the threads on Linux. Do not allocate memory on the hot path.
- **Experiment** Compare a mutex queue with SPSC, busy-spin with a condition variable wait, padding with no padding, and `seq_cst` with acquire/release. Put the results in a table.
- **Result** A one-page design README with the numbers that _you_ measured. Use this document in your interviews.

## Phase 7 · weeks 47–52 · Interview practice

- Write code by hand in an empty file, with a time limit, in a mixed sequence: queue, pool, spinlock, SPSC, seqlock.
- Mock interviews. I am the interviewer. One task: "Explain your capstone in 10 minutes."
- Find the bug in code examples. Do a review of the C++20 additions: `atomic::wait/notify`, `atomic_ref`, `stop_token`.

---

## The structure of each lesson

1. **Warm-up recall** (5 min): questions about earlier lessons. Answer from memory. Recall after a time gap helps you keep the knowledge for a long time.
2. **The necessary knowledge** (10 min), with references to the book or to a primary source.
3. **Hands-on lab** (20 min): predict, write by hand, run, measure, explain.
4. **Interview answer** (5 min): say a 60-second answer aloud. Then send it to me. I give you feedback.
5. **Cheat sheet**: one Markdown file in [`cheatsheets/`](../cheatsheets/) for each lesson. Read it again from time to time.

See also: [Lab toolkit](lab-toolkit.md) · [Resources](../RESOURCES.md) · [Pitfalls](../PITFALLS.md)
