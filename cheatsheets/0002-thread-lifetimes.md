# Cheat sheet 0002: Thread lifetimes

Lesson: [0002-thread-lifetimes.html](../lessons/0002-thread-lifetimes.html) · Lab: [`labs/02-lifetimes/main.cpp`](../labs/02-lifetimes/main.cpp) · Finished: 2026-12-04

## 1. join or detach: you must choose one

| Operation | What occurs | Risk |
| --- | --- | --- |
| `t.join()` | The caller waits until the thread finishes. | The caller blocks. |
| `t.detach()` | Nothing waits. The thread runs in the background. You cannot join it later. | The thread can use objects that were destroyed. |
| Neither | The destructor of `std::thread` calls `std::terminate()`. | The program stops. |

**Key rule:** a thread must not use an object after the lifetime of that object ends. `join()` controls the order. `detach()` gives no control.

`std::jthread` (C++20): the destructor calls `join()` automatically. It is safe also when an exception occurs.

## 2. The copy rule

`std::thread t(f, a, b);` **copies** `a` and `b` into storage that the new thread owns. Then it gives the copies to `f` as rvalues ([cppreference](https://en.cppreference.com/w/cpp/thread/thread/thread)).

| Parameter of `f` | `std::thread t(f, total)` | Result |
| --- | --- | --- |
| `long` | compiles | `f` gets a copy |
| `const long&` | compiles | `f` reads a **copy**, silently |
| `long&` | **does not compile** (`static_assert ... __is_invocable_v`) | Use `std::ref(total)` |

**Why copy by default:** the thread can live longer than the caller's local variables. A copy is always safe. `std::ref` means: "I make sure that this object lives long enough."

The same `__is_invocable_v` error also occurs when the function needs an argument that you did not give (Lab 1, the lambda with `int index`).

## 3. Three ways a thread can get a caller's variable

1. `std::ref(x)` as an argument.
2. A pointer argument: `&x`.
3. A lambda capture by reference: `[&]` or `[&x]`.

All three are safe only if the thread ends before `x` is destroyed. In Lab 1, `[&results]` was safe because `main` joined first.

## 4. What you measured (M2, debug build)

The program: `start_worker()` has a local `long total = 0;`. It starts `add` with `std::ref(total)`, calls `detach()`, and returns. `add` sleeps 100 ms, then does `total += 5` and prints.

| Build | Result |
| --- | --- |
| `debug` | Prints garbage such as `6156117821`. **No crash, no error.** |
| `asan` with `ASAN_OPTIONS=detect_stack_use_after_return=1` | `ERROR: AddressSanitizer: stack-use-after-return`, in `add`, memory in the frame of `start_worker()` |
| `asan` without the option | A less clear name: `stack-buffer-underflow` or `stack-use-after-scope` |

```sh
cmake --preset asan && cmake --build --preset asan
ASAN_OPTIONS=detect_stack_use_after_return=1 ./build/asan/02-lifetimes
```

## 5. Fixes, from best to worst

| Fix | Result |
| --- | --- |
| `t.join()` before `start_worker()` returns, or `std::jthread` | Correct. The worker ends before `total` is destroyed. |
| Pass by value, and return the result another way (Phase 2: `std::future`) | Correct. No shared object. |
| `static long total` or a global | The lifetime is fixed, but all calls share one variable. Two workers → data race. |
| A sleep in the caller | Wrong. It changes the timing, and proves nothing. |

## 6. Interview answer template

"You want a thread to update a local variable of the caller. How do you pass it, and what can go wrong?"

1. **How:** `std::thread` copies its arguments. A `T&` parameter does not compile, so use `std::ref`.
2. **Why it copies:** the thread can live longer than the caller's stack frame.
3. **What can go wrong:** with `detach()`, the thread can use the variable after it is destroyed. This is undefined behavior: garbage values, with no crash.
4. **Prevention:** join before the scope ends. Use `std::jthread` or an RAII guard, so that the join also occurs when an exception occurs.
5. **How to find it:** AddressSanitizer reports "stack-use-after-return".

## 7. The data race definition (spaced recall from Lesson 1)

There is a data race if all four conditions are true: same location, different threads, at least one **write**, at least one **not atomic**, and **no happens-before** relation. An unlock _synchronizes with_ a later lock of the same mutex. Thus, the operations before the unlock _happen before_ the operations after the lock.

## 8. Self-test

Answer from memory first.

1. `void f(int& x); int v = 0; std::thread t(f, v);` What occurs, and why?
2. Why is the default "copy", and not "reference"?
3. A detached thread wrote to a destroyed local variable. The program printed a number and did not crash. Is the program correct?
4. Which ASan option makes the report say "stack-use-after-return" on macOS?
5. Your fix makes `total` `static`. What goes wrong when two workers run?

<details>
<summary>Answers</summary>

1. It does not compile. The thread copies `v` and gives the copy as an rvalue. An `int&` cannot bind to an rvalue. Use `std::ref(v)`.
2. The thread can live longer than the caller's local variables. A copy belongs to the thread, so it is always safe.
3. No. Use after destruction is undefined behavior. A silent wrong value is the usual result.
4. `ASAN_OPTIONS=detect_stack_use_after_return=1`.
5. Both workers write the same variable with no synchronization: a data race. The lifetime is fixed, but the variable is now shared.

</details>
