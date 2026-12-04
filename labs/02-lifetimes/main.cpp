// A function void add(long& total, int n) that does total += n;.
// In main: long total = 0;, then std::thread t(add, total, 5);, then t.join();, then print total.

#include <thread>
#include <iostream>
#include <chrono>

void add(long& total, int n) {
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    total += n;
    std::cout << "total = " << total << "\n";
}

// A new function void start_worker(). It declares a local long total = 0;, 
// starts std::thread t(add, std::ref(total), 5);, and calls t.detach();.
// main calls start_worker(), sleeps for 300 ms, and prints "done".

void start_worker() {
    // long total = 0;
    long total = 0;
    std::thread t(add, std::ref(total), 5);
    t.detach();
    std::this_thread::sleep_for(std::chrono::milliseconds(300));
    // start_worker returned, destorying total local var, but t is still running and using the total var address
}

int main() {    
    // long total = 0;
    // std::thread t(add, std::ref(total), 5);
    // t.join();
    // std::cout << "total = " << total << "\n";

    std::cout << "starting worker thread\n";
    start_worker();
    std::this_thread::sleep_for(std::chrono::milliseconds(300));
    std::cout << "done\n";
}