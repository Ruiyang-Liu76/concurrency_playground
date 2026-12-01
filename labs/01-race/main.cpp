#include <chrono>
#include <thread>
#include <iostream>
#include <vector>
#include <string_view>
#include <mutex>
#include <atomic>
#include <functional> // Required for std::ref

// global
long racy_counter = 0;

long mutex_counter = 0;
std::mutex m;
constexpr int kIters = 1000000;

void increment() {
    for (auto i=0; i < kIters; ++i) {
        ++racy_counter;
    }
}

void mutex_increment() {
    for (auto i=0; i < kIters; ++i) {
        std::lock_guard<std::mutex> lg(m);
        ++mutex_counter;
    }
}

std::atomic<long> atomic_counter{0};
void atomic_increment() {
    for (auto i=0; i < kIters; ++i) {
        ++atomic_counter;
    }
}

int main(int argc, char* argv[]) {
    if (argc < 2) {
        std::cerr << "usage: " << argv[0] << " racy|mutex|atomic|local\n";
        return 1;
    }

    const int kThreads = 4;
    auto t0 = std::chrono::steady_clock::now();

    std::string_view mode = argv[1];
    if (mode == "racy") {
        std::cout << "you chose racy\n";

        std::vector<std::thread> vec;
        for (auto i=0; i < kThreads; ++i) {
            vec.emplace_back(std::thread(&increment));
        }

        for (auto i=0; i < kThreads; ++i) {
            vec[i].join();
        }
        
        std::cout << "expected: " << kThreads * kIters << ", actual: " 
        << racy_counter << ", lost: " << kThreads * kIters - racy_counter << "\n";

    } else if (mode == "mutex") {
        std::cout << "you chose mutex\n";

        std::vector<std::thread> vec;
        for (auto i=0; i < kThreads; ++i) {
            vec.emplace_back(std::thread(&mutex_increment));
        }

        for (auto i=0; i < kThreads; ++i) {
            vec[i].join();
        }

        std::cout << "expected: " << kThreads * kIters << ", actual: " 
        << mutex_counter << ", lost: " << kThreads * kIters - mutex_counter << "\n";
    }
    else if (mode == "atomic") {
        std::cout << "you chose atomic\n";

        std::vector<std::thread> vec;
        for (auto i=0; i < kThreads; ++i) {
            vec.emplace_back(std::thread(&atomic_increment));
        }

        for (auto i=0; i < kThreads; ++i) {
            vec[i].join();
        }

        std::cout << "expected: " << kThreads * kIters << ", actual: " 
        << atomic_counter << ", lost: " << kThreads * kIters - atomic_counter << "\n";
    }
    else if (mode == "local") {
        std::cout << "you chose local\n";

        std::vector<std::thread> vec;
        std::vector<long> results(kThreads);

        for (auto i=0; i < kThreads; ++i) {
            std::thread thread_lambda_increment([&results](int index) {
                long scoped_counter = 0;
                for (auto i=0; i < kIters; ++i) {
                    ++scoped_counter;
                }
                results[index] = scoped_counter;
            }, i);

            vec.emplace_back(std::move(thread_lambda_increment));
        }

        for (auto i=0; i < kThreads; ++i) {
            vec[i].join();
        }

        // sum
        long local_counter = 0;
        for (auto i=0; i < kThreads; ++i) {
            local_counter += results[i];
        }

        std::cout << "expected: " << kThreads * kIters << ", actual: " 
        << local_counter << ", lost: " << kThreads * kIters - local_counter << "\n";
    }
    else {
        std::cerr << "unknown mode: " << mode << "\n";
        return 1;
    }

    auto us = std::chrono::duration_cast<std::chrono::microseconds>(
                std::chrono::steady_clock::now() - t0).count();
    
    std::cout << "timer: " << us << "\n";
    
    return 0;
}
