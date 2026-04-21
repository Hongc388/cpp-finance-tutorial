import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-6',
  slug: 'performance-hft-techniques',
  title: 'Performance & HFT Techniques',
  subtitle: 'Memory, atomics, and microsecond-level optimization',
  estimatedMinutes: 40,
  sections: [
    {
      type: 'text',
      content: `## Why Performance Matters

At the HFT level, performance is measured in **nanoseconds**. A single cache miss can cost ~100ns. A memory allocation can cost ~1,000ns. A context switch can cost ~10,000ns.

This means the standard advice "don't optimize prematurely" still applies for most code — but the hot path (the order submission loop) must be optimized aggressively.

### Key Performance Principles

1. **Prefer stack over heap** — stack allocation is just a pointer decrement (nanoseconds). Heap allocation calls the allocator (~1,000ns).
2. **Pre-allocate memory** — allocate once upfront, never in the hot loop.
3. **Cache-friendly data layout** — access memory sequentially, not randomly.
4. **Avoid virtual functions in hot paths** — virtual dispatch requires an extra memory lookup.
5. **Use lock-free data structures** — mutex locks block for microseconds.`,
    },
    {
      type: 'code',
      title: 'Stack vs Heap vs Pre-allocated: Benchmark',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <chrono>
#include <vector>

// Helper to measure execution time
template<typename Func>
double benchmarkMs(Func func, int iterations) {
    auto start = std::chrono::high_resolution_clock::now();
    func(iterations);
    auto end   = std::chrono::high_resolution_clock::now();
    return std::chrono::duration<double, std::milli>(end - start).count();
}

// BAD: heap allocation every iteration (calls malloc/free each time)
void heapAlloc(int n) {
    for (int i = 0; i < n; i++) {
        double* price = new double(100.0 + i);
        (void)price;
        delete price;
    }
}

// GOOD: stack allocation (just moves stack pointer)
void stackAlloc(int n) {
    for (int i = 0; i < n; i++) {
        double price = 100.0 + i;
        (void)price;
    }
}

// BEST: pre-allocate vector once, reuse
void preAllocated(int n) {
    std::vector<double> prices;
    prices.reserve(n);  // one allocation upfront
    for (int i = 0; i < n; i++)
        prices.push_back(100.0 + i);
}

int main() {
    const int N = 500000;
    printf("Benchmark: %d iterations\\n\\n", N);
    printf("%-22s %.3f ms\\n", "Heap allocation:",  benchmarkMs(heapAlloc,    N));
    printf("%-22s %.3f ms\\n", "Stack allocation:", benchmarkMs(stackAlloc,   N));
    printf("%-22s %.3f ms\\n", "Pre-allocated:",    benchmarkMs(preAllocated, N));
    printf("\\n(Stack and pre-allocated should be ~10-50x faster than heap)\\n");
    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Lock-Free Programming with Atomics

In HFT, multiple threads process market data simultaneously. Traditional **mutex locks** have ~1-5 microsecond overhead — unacceptable when your target latency is <1 microsecond.

**Lock-free programming** uses CPU atomic instructions instead of locks. The key is \`std::atomic<T>\`:

- \`store()\` — atomically write a value
- \`load()\` — atomically read a value
- \`fetch_add()\` — atomically add and return old value
- \`compare_exchange_weak()\` — atomically compare and swap (CAS)

These map directly to single CPU instructions (no locking needed).

### Memory Ordering

\`std::memory_order_relaxed\` — no ordering guarantees, just atomicity. Fastest option when you just need a counter to be correct, don't care about order relative to other operations.`,
    },
    {
      type: 'code',
      title: 'Lock-Free Market Data Stats with std::atomic',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <atomic>
#include <thread>
#include <vector>
#include <chrono>

struct MarketDataStats {
    std::atomic<long long> updateCount{0};
    std::atomic<long long> lastPriceCents{0};  // store price in cents (integer, safe)

    void onPriceUpdate(double price) {
        lastPriceCents.store((long long)(price * 100),
                             std::memory_order_relaxed);
        updateCount.fetch_add(1, std::memory_order_relaxed);
    }

    double getLastPrice() const {
        return lastPriceCents.load(std::memory_order_relaxed) / 100.0;
    }

    long long getCount() const {
        return updateCount.load(std::memory_order_relaxed);
    }
};

int main() {
    MarketDataStats stats;
    const int updatesPerThread = 250000;
    const int numThreads = 4;

    auto worker = [&](int id) {
        for (int i = 0; i < updatesPerThread; i++)
            stats.onPriceUpdate(100.0 + i * 0.01);
    };

    auto start = std::chrono::high_resolution_clock::now();

    std::vector<std::thread> threads;
    for (int i = 0; i < numThreads; i++)
        threads.emplace_back(worker, i);
    for (auto& t : threads) t.join();

    auto end = std::chrono::high_resolution_clock::now();
    double ms = std::chrono::duration<double, std::milli>(end - start).count();

    printf("Threads: %d  |  Updates per thread: %d\\n", numThreads, updatesPerThread);
    printf("Total updates: %lld  (expected: %d)\\n",
           stats.getCount(), numThreads * updatesPerThread);
    printf("Time: %.2f ms  =>  %.0f updates/sec\\n",
           ms, (numThreads * updatesPerThread) / (ms / 1000.0));

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Smart Pointers: Safe Memory Management

Raw \`new\`/\`delete\` is error-prone — memory leaks and double-frees crash production systems. Modern C++ (C++11+) provides **smart pointers** that automatically clean up:

| Smart Pointer | Ownership | Use Case |
|---|---|---|
| \`std::unique_ptr\` | Single owner | Most objects — use by default |
| \`std::shared_ptr\` | Shared ownership | When multiple owners needed |
| \`std::weak_ptr\` | Non-owning reference | Break reference cycles |

In financial systems, memory leaks in a process that runs 24/7 can gradually consume all RAM and crash the system hours later — catastrophic. Smart pointers prevent this.`,
    },
    {
      type: 'code',
      title: 'Smart Pointers for Financial Instruments',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <memory>
#include <vector>
#include <string>

class Instrument {
protected:
    std::string name;
    double value;
public:
    Instrument(std::string n, double v) : name(n), value(v) {}
    virtual void describe() const = 0;
    virtual ~Instrument() {}
};

class Stock : public Instrument {
    double shares;
public:
    Stock(std::string n, double price, double qty)
        : Instrument(n, price), shares(qty) {}
    void describe() const override {
        printf("  [Stock] %-10s  $%.2f x %.0f = $%.2f\\n",
               name.c_str(), value, shares, value * shares);
    }
};

class Bond : public Instrument {
    double coupon;
public:
    Bond(std::string n, double face, double c)
        : Instrument(n, face), coupon(c) {}
    void describe() const override {
        printf("  [Bond]  %-10s  Face=$%.2f  Coupon=%.1f%%\\n",
               name.c_str(), value, coupon * 100);
    }
};

int main() {
    // Portfolio owns the instruments — unique_ptr handles cleanup automatically
    std::vector<std::unique_ptr<Instrument>> portfolio;

    portfolio.push_back(std::make_unique<Stock>("AAPL",  153.45, 1000));
    portfolio.push_back(std::make_unique<Stock>("NVDA",  820.00,  500));
    portfolio.push_back(std::make_unique<Bond> ("UST10Y", 1000.0, 0.04));
    portfolio.push_back(std::make_unique<Bond> ("CORP5Y", 1000.0, 0.055));

    std::cout << "=== PORTFOLIO ===" << std::endl;
    for (const auto& inst : portfolio)
        inst->describe();

    // No delete needed — unique_ptr cleans up when portfolio goes out of scope
    std::cout << "\\n(Memory automatically freed when portfolio goes out of scope)" << std::endl;
    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'Why is new/delete inside a tight trading loop bad for HFT performance?',
      options: [
        'It produces incorrect results',
        'Heap allocation calls the memory allocator which takes ~1,000ns — too slow for microsecond latency',
        'It causes integer overflow',
        'The compiler cannot optimize new/delete',
      ],
      answer: 1,
      explanation:
        'Heap allocation (new) calls the system memory allocator which must find a free block, possibly lock a mutex, and update bookkeeping structures — this takes ~1,000ns. In a loop running millions of times per second, this adds up to milliseconds of wasted latency. Pre-allocate outside the loop.',
    },
    {
      type: 'quiz',
      question: 'What problem do std::unique_ptr and std::shared_ptr solve?',
      options: [
        'They make code run faster',
        'They automatically free heap memory when no longer needed, preventing leaks and double-frees',
        'They prevent integer overflow',
        'They enable multithreading',
      ],
      answer: 1,
      explanation:
        'Smart pointers use RAII (Resource Acquisition Is Initialization). unique_ptr destroys its object when it goes out of scope. shared_ptr destroys when the last reference is gone. This prevents memory leaks in long-running financial systems.',
    },
  ],
}

export default lesson
