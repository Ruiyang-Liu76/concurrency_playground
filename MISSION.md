# Mission: C++ Concurrency for HFT and Hedge Fund Interviews

## Why

Pass the C++ concurrency interviews at HFT firms and hedge funds by late 2027, and get a job there. I have 4 years of C++ at Bloomberg (post-trade capture). Concurrency is my weakest area. Interviewers at these firms ask difficult questions about the memory model, atomics, lock-free structures, and latency.

## Success looks like

- I write correct thread-safe code by hand, **without AI and without a compiler**, under interview pressure. Examples: a lock-based queue, a thread pool, a spinlock, an SPSC ring buffer, a seqlock.
- I explain _why_ code is correct with the terms of the C++ memory model: happens-before, acquire/release, seq_cst. "It uses a mutex" is not a sufficient answer.
- I find the race, deadlock, or memory-order bug in a code example in a few minutes.
- I explain the hardware: cache lines, coherence, false sharing, store buffers, and the differences between x86 and ARM.
- I explain a latency-focused design that I built: a small pipeline from market data to order book to strategy. I give p50 and p99 numbers that I measured.

## Constraints

- Time: 1 to 4 hours each week. I also have other learning work. Each lesson must take 30 to 45 minutes and be complete in itself.
- Timeline: approximately 12 months. Interviews start approximately in late 2027. I move to a new C++ team at Bloomberg in early 2027.
- Book: I read _C++ Concurrency in Action_ (2nd ed.) at the same time. I have read chapters 1 to 3.
- Hardware: Apple M2 (ARM64, macOS, Apple clang 21). The target firms use x86-64 Linux, so later labs need an x86 Linux machine.
- I type all lab code by hand. In the last year, I used AI to write most of my code, and my recall became weak.
- All text for me must use ASD-STE100 Simplified Technical English.

## Out of scope (for now)

- GPU and CUDA, OpenMP, MPI, distributed systems.
- Kernel bypass networks (DPDK, Solarflare/ef_vi) and FPGA. I only need to know these names.
- Coroutines and executors (`std::execution`). Add them only if a target firm asks about them.
