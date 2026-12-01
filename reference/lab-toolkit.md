# Lab toolkit

How to build, run and examine each lab in this workspace.

## Make a new lab

Each folder in `labs/` becomes one executable with the same name as the folder. The build uses all the `.cpp` files in the folder, C++20, and compiler warnings.

```sh
mkdir labs/01-race && $EDITOR labs/01-race/main.cpp
```

## Build presets

| Preset | Flags | Use |
| --- | --- | --- |
| `debug` | `-O0 -g` | See the behavior without optimization. Use the debugger. |
| `release` | `-O3` | Measure times. See what the optimizer does to code with a data race. |
| `tsan` | `-O2 -g -fsanitize=thread` | **Prove** that there are no data races. Run all labs with this preset. |
| `asan` | `-O0 -g -fsanitize=address` | Find references to destroyed objects and use-after-free. |

```sh
cmake --preset tsan              # configure: do this one time for each preset, and again after you add a lab folder
cmake --build --preset tsan      # build
./build/tsan/01-race racy        # run
```

**Warning:** Before you trust a number, make sure that the path of the binary agrees with the preset that you built. In Lab 1, a release build followed by a run of the debug binary gave a wrong conclusion.

## Read the compiler warnings first

Read the warnings before you run the program. In Lab 1, the `-Wunused-comparison` warning showed the `for` loop bug before the program ran.

## How to read a ThreadSanitizer report

```text
WARNING: ThreadSanitizer: data race
  Write of size 4 at 0x... by thread T1:      ← access 1: which thread, which size
    #0 ... main.cpp:12                         ← your line. Read the top frame first.
  Previous write of size 4 at 0x... by thread T2:   ← access 2: it conflicts with access 1
    #0 ... main.cpp:12
  Location is global 'counter' ...             ← the variable
  Thread T1 created by main thread at: ...     ← the line that started the thread
```

**Limits** ([clang docs](https://clang.llvm.org/docs/ThreadSanitizer.html)):

- TSan examines only the code paths that the program executed. A run with no warnings means "TSan saw no data race". It does not prove that the code has no data race.
- TSan only observes and reports. It never blocks an access, and it does not make the threads run in sequence.
- TSan makes the program approximately 2 to 20 times slower, and its reports change the timing. Do not use the output or the times of a TSan run as a measurement.
- `TSAN_OPTIONS=report_bugs=0 ./build/tsan/<lab>` runs the program without the reports.

## Read the assembly

```sh
clang++ -std=c++20 -O3 -S labs/01-race/main.cpp -o - | grep -A 8 "^__Z9incrementv:"
```

- `__Z9incrementv` is the mangled name of `increment()`.
- ARM64: `ldr` = load, `str` = store, `add` = add, `ldaddal` = atomic add (load + add + store in one instruction), `b.ne` = jump if not equal (a loop).
- You can also use [godbolt.org](https://godbolt.org).

## Timer code

You can copy this code. Type all other code yourself.

```cpp
#include <chrono>
auto t0 = std::chrono::steady_clock::now();
/* ... work ... */
auto us = std::chrono::duration_cast<std::chrono::microseconds>(
              std::chrono::steady_clock::now() - t0).count();
```

Run each measurement three times or more. With one run, a 15% difference can be noise.

## Data about this laptop

| Item | Value | Why it is important |
| --- | --- | --- |
| CPU | Apple M2: 4 performance cores and 4 efficiency cores, arm64 | ARM has a weak memory order. Reorders are visible (Phase 3). |
| `hw.cachelinesize` | 128 B | False sharing (Phase 4). On x86, the value is 64 B. |
| `hardware_destructive_interference_size` | 256 (libc++) | This value is different from the value above. We will discuss the reason. |
| Thread pinning and `perf` | Not available on macOS | Phase 4 and later phases need an x86 Linux machine. |

See also: [Course map](roadmap.md)
