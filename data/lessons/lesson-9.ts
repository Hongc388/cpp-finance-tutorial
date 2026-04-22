import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-9',
  slug: 'smart-pointers',
  title: 'Smart Pointers & Memory Management',
  subtitle: 'Write leak-proof, safe C++ for financial applications',
  estimatedMinutes: 45,
  sections: [
    // ── SECTION 1: THE MEMORY PROBLEM ────────────────────────────────────────────
    {
      type: 'text',
      content: `## The Memory Problem in C++

C++ gives you two places to store data:

| Location | Lifetime | Size | Who frees it? |
|---|---|---|---|
| **Stack** | Automatic — freed when scope exits | Small, fixed at compile time | Compiler |
| **Heap** | Manual — persists until you free it | Any size, runtime-determined | **You** |

Stack allocation is always safe — the compiler handles everything. Heap allocation (via \`new\`) requires **you** to call \`delete\` when done. If you forget, you get a **memory leak**.

\`\`\`cpp
// DANGEROUS: raw heap allocation
Instrument* makeOption() {
    return new EuropeanOption(155.0, 160.0, 0.05, 0.5, 0.25);
}

void processOrder() {
    Instrument* opt = makeOption();
    if (marketClosed) return;   // ← LEAK: delete never called on this path!
    // ... use opt ...
    delete opt;                 // only reached if marketClosed is false
}
\`\`\`

In a high-frequency trading system processing **1 million orders per second**, a single leaked \`Instrument\` object per order means 1 million un-freed heap allocations per second. Within minutes, memory is exhausted and the process crashes — in the middle of the trading day.

**Three classic memory bugs:**
1. **Memory leak** — \`new\` without \`delete\` → memory never returned to OS
2. **Dangling pointer** — using a pointer after \`delete\` → undefined behavior, silent data corruption
3. **Double-free** — calling \`delete\` twice → heap corruption crash`,
    },

    // ── SECTION 2: CALLOUT — REAL-WORLD MEMORY LEAK ──────────────────────────────
    {
      type: 'callout',
      variant: 'mistake',
      title: 'Memory leaks have caused real trading system outages',
      content: 'A leading algorithmic trading firm traced a mid-session crash to a leaked pricing object that accumulated over 6 hours until the process ran out of virtual address space. The trade desk was offline for 45 minutes during peak hours — costing millions in missed opportunities and regulatory scrutiny. The fix was a one-line change: replace `Instrument*` with `std::unique_ptr<Instrument>`.',
    },

    // ── SECTION 3: UNIQUE_PTR BASICS (TEXT) ──────────────────────────────────────
    {
      type: 'text',
      content: `## std::unique_ptr — Exclusive Ownership

\`std::unique_ptr<T>\` is a wrapper around a raw pointer that **automatically calls \`delete\`** when it goes out of scope. This pattern is called **RAII** (Resource Acquisition Is Initialisation).

\`\`\`cpp
#include <memory>

{
    std::unique_ptr<Instrument> opt = std::make_unique<EuropeanOption>(...);
    // ... use opt like a raw pointer ...
    opt->price();   // arrow operator works just like raw pointer
}   // ← Instrument is AUTOMATICALLY deleted here. No memory leak.
\`\`\`

**Key properties:**

| Property | Details |
|---|---|
| Ownership | Exactly one \`unique_ptr\` owns the object at any time |
| Copying | **Not allowed** — would create two owners |
| Moving | **Allowed** — transfers ownership to the new \`unique_ptr\` |
| Overhead | **Zero** — same performance as a raw pointer |
| Null safety | Default-constructed to \`nullptr\`, safe to check before use |

**Always use \`std::make_unique<T>(args...)\`** instead of \`new T(args...)\`. It is exception-safe and eliminates an entire class of bugs.`,
    },

    // ── SECTION 4: UNIQUE_PTR RUNNABLE ───────────────────────────────────────────
    {
      type: 'code',
      title: 'unique_ptr — automatic destruction in action',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <memory>
#include <string>

class Instrument {
public:
    virtual std::string name()  const = 0;
    virtual double      price() const = 0;
    virtual ~Instrument() {
        std::cout << "  [" << name() << " destroyed]" << std::endl;
    }
};

class Stock : public Instrument {
    std::string ticker_;
    double      price_;
public:
    Stock(std::string t, double p) : ticker_(t), price_(p) {
        std::cout << "  [" << ticker_ << " created @ $" << p << "]" << std::endl;
    }
    std::string name()  const override { return ticker_; }
    double      price() const override { return price_;  }
};

// Factory: returns unique_ptr — caller owns the object
std::unique_ptr<Instrument> createStock(const std::string& t, double p) {
    return std::make_unique<Stock>(t, p);
}

int main() {
    std::cout << "--- entering scope ---" << std::endl;
    {
        auto aapl = createStock("AAPL", 155.0);
        auto msft = createStock("MSFT", 380.0);

        std::cout << aapl->name() << " price: $" << aapl->price() << std::endl;
        std::cout << msft->name() << " price: $" << msft->price() << std::endl;
        std::cout << "--- leaving scope ---" << std::endl;
    }  // unique_ptrs destroyed here — destructors called automatically
    std::cout << "After scope: no leaks, no manual delete" << std::endl;
    return 0;
}`,
    },

    // ── SECTION 5: FILL-IN-BLANK — FACTORY WITH UNIQUE_PTR ───────────────────────
    {
      type: 'fill_in_blank',
      title: 'Write a factory function returning unique_ptr',
      instruction: 'Write a factory function `createBond(face, couponRate)` that returns a `std::unique_ptr<Instrument>`. Use `std::make_unique<Bond>(...)`. The Bond class is provided.',
      codeBefore: `#include <iostream>
#include <memory>
#include <string>
#include <iomanip>

class Instrument {
public:
    virtual double      price()  const = 0;
    virtual std::string name()   const = 0;
    virtual ~Instrument() = default;
};

// Simple bond: price = face × (1 + couponRate)
class Bond : public Instrument {
    double face_, rate_;
public:
    Bond(double face, double rate) : face_(face), rate_(rate) {}
    double      price() const override { return face_ * (1.0 + rate_); }
    std::string name()  const override { return "Bond";                 }
};`,
      placeholder: `// Write the factory function here:
std::unique_ptr<Instrument> createBond(double face, double couponRate) {
    return ...; // use std::make_unique<Bond>(...)
}`,
      solution: `std::unique_ptr<Instrument> createBond(double face, double couponRate) {
    return std::make_unique<Bond>(face, couponRate);
}`,
      codeAfter: `int main() {
    auto bond = createBond(100000.0, 0.04);
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Bond price: $" << bond->price() << std::endl;
    // bond auto-deleted when main() returns
    return 0;
}`,
      expectedOutput: 'Bond price: $104000',
    },

    // ── SECTION 6: MOVING UNIQUE_PTRS (TEXT) ─────────────────────────────────────
    {
      type: 'text',
      content: `## Moving unique_ptr into a Portfolio

Because \`unique_ptr\` cannot be copied (that would violate single ownership), you must **move** it when transferring ownership into a container:

\`\`\`cpp
std::vector<std::unique_ptr<Instrument>> portfolio;

auto stock = std::make_unique<Stock>("AAPL", 155.0);
portfolio.push_back(std::move(stock));  // ← move transfers ownership
// 'stock' is now nullptr — the vector owns the object
\`\`\`

Or create directly in place:
\`\`\`cpp
portfolio.push_back(std::make_unique<Stock>("MSFT", 380.0));  // cleaner
\`\`\`

When the \`portfolio\` vector is destroyed, every \`unique_ptr\` in it calls \`delete\` on its \`Instrument\` — **zero manual cleanup required**.

The range-for loop uses \`const auto&\` to iterate **without transferring ownership**:
\`\`\`cpp
for (const auto& inst : portfolio) {
    std::cout << inst->price() << std::endl;   // read-only, no move
}
\`\`\``,
    },

    // ── SECTION 7: PORTFOLIO WITH UNIQUE_PTR (RUNNABLE) ──────────────────────────
    {
      type: 'code',
      title: 'Portfolio holding polymorphic instruments via unique_ptr',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <memory>
#include <vector>
#include <string>
#include <iomanip>
#include <numeric>

class Instrument {
public:
    virtual std::string name()  const = 0;
    virtual double      price() const = 0;
    virtual ~Instrument() = default;
};

class Stock : public Instrument {
    std::string ticker_; double price_;
public:
    Stock(std::string t, double p) : ticker_(t), price_(p) {}
    std::string name()  const override { return ticker_; }
    double      price() const override { return price_;  }
};

class Bond : public Instrument {
    double face_, rate_;
public:
    Bond(double face, double rate) : face_(face), rate_(rate) {}
    std::string name()  const override { return "Bond";                  }
    double      price() const override { return face_ * (1.0 + rate_);  }
};

int main() {
    std::vector<std::unique_ptr<Instrument>> portfolio;

    // push_back with make_unique — clean one-liner, no raw new
    portfolio.push_back(std::make_unique<Stock>("AAPL",  155.00));
    portfolio.push_back(std::make_unique<Stock>("MSFT",  380.00));
    portfolio.push_back(std::make_unique<Bond>(100000.0, 0.04));

    std::cout << std::fixed << std::setprecision(2);
    double total = 0;
    for (const auto& inst : portfolio) {
        std::cout << std::left << std::setw(12) << inst->name()
                  << " $" << inst->price() << std::endl;
        total += inst->price();
    }
    std::cout << "Total:        $" << total << std::endl;
    // All instruments auto-deleted when portfolio goes out of scope
    return 0;
}`,
    },

    // ── SECTION 8: SHARED_PTR (TEXT) ─────────────────────────────────────────────
    {
      type: 'text',
      content: `## std::shared_ptr — Shared Ownership

Sometimes **multiple owners** need to share a single object's lifetime. \`std::shared_ptr<T>\` tracks how many owners exist using an **atomic reference counter**:

- Every copy increments the counter
- Every destruction or \`reset()\` decrements the counter
- When the counter reaches zero, the object is deleted

**Finance use case:** A \`MarketData\` object (spot price, volatility, rate) is shared by a call pricer, a put pricer, and a risk monitor simultaneously. All three need it alive as long as any of them is running.

\`\`\`cpp
auto mktData = std::make_shared<MarketData>("AAPL", 155.0, 0.25, 0.05);
//   ref count = 1

{
    CallPricer call(mktData);   // ref count = 2
    PutPricer  put(mktData);    // ref count = 3
}   // call and put destroyed → ref count = 1

// mktData still alive — last owner hasn't gone out of scope
\`\`\`

**Comparison:**

| | unique_ptr | shared_ptr |
|---|---|---|
| Owners | 1 | Many |
| Copyable | No | Yes |
| Overhead | Zero | Atomic ref-count (10–20× raw pointer) |
| Use when | Single owner | Shared lifetime across subsystems |`,
    },

    // ── SECTION 9: SHARED_PTR MARKET DATA (RUNNABLE) ─────────────────────────────
    {
      type: 'code',
      title: 'shared_ptr — multiple pricing engines sharing market data',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <memory>
#include <string>

struct MarketData {
    std::string ticker;
    double spot, vol, rate;
    MarketData(std::string t, double s, double v, double r)
        : ticker(t), spot(s), vol(v), rate(r) {}
    ~MarketData() {
        std::cout << "  [MarketData(" << ticker << ") freed]" << std::endl;
    }
};

class PricingEngine {
    std::shared_ptr<MarketData> md_;
    std::string name_;
public:
    PricingEngine(std::string n, std::shared_ptr<MarketData> md)
        : name_(n), md_(md) {}

    void report() const {
        std::cout << name_ << ": " << md_->ticker
                  << " spot=$" << md_->spot
                  << "  (owners=" << md_.use_count() << ")" << std::endl;
    }
};

int main() {
    auto md = std::make_shared<MarketData>("AAPL", 155.0, 0.25, 0.05);
    std::cout << "After creation:  owners=" << md.use_count() << std::endl;

    {
        PricingEngine call("CallPricer", md);
        PricingEngine put ("PutPricer",  md);
        PricingEngine risk("RiskMonitor", md);

        call.report();
        put.report();
        risk.report();

        std::cout << "Inside scope:    owners=" << md.use_count() << std::endl;
    }  // call, put, risk destroyed here

    std::cout << "After scope:     owners=" << md.use_count() << std::endl;
    // md destroyed here when last owner goes out of scope
    return 0;
}`,
    },

    // ── SECTION 10: CALLOUT — SHARED_PTR PERFORMANCE ─────────────────────────────
    {
      type: 'callout',
      variant: 'warning',
      title: 'shared_ptr has real performance overhead in hot paths',
      content: '`shared_ptr` uses **atomic** reference counting — thread-safe, but 10–20× slower than a raw pointer increment. In an HFT inner loop pricing 10 million options per second, `shared_ptr` copies in the critical path can halve throughput. **Rule of thumb:** use `shared_ptr` for shared configuration, market data caches, and objects that cross subsystem boundaries — never in the innermost pricing loop. Prefer `unique_ptr` or raw pointers with documented ownership for hot paths.',
    },

    // ── SECTION 11: TRACE — REF COUNT ────────────────────────────────────────────
    {
      type: 'trace',
      title: 'Trace reference count changes',
      code: `#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(42);
    std::cout << a.use_count() << std::endl;   // line 1

    auto b = a;
    std::cout << a.use_count() << std::endl;   // line 2

    {
        auto c = a;
        std::cout << a.use_count() << std::endl;  // line 3
    }
    std::cout << a.use_count() << std::endl;   // line 4

    b.reset();
    std::cout << a.use_count() << std::endl;   // line 5
    return 0;
}`,
      answer: `1\n2\n3\n2\n1`,
      hint: 'Each assignment (b=a, c=a) increments the count. Each destruction (c at end of inner scope) and reset() decrements it. Track carefully — only `a` remains at the end.',
    },

    // ── SECTION 12: WEAK_PTR (TEXT) ──────────────────────────────────────────────
    {
      type: 'text',
      content: `## std::weak_ptr — Observing Without Owning

A \`weak_ptr\` holds a **non-owning reference** to a \`shared_ptr\`-managed object:
- It does **not** increment the reference count
- It does **not** prevent the object from being deleted
- To use the object, you must call \`.lock()\` to get a temporary \`shared_ptr\`
- \`.lock()\` returns \`nullptr\` if the object has already been deleted

**Finance use case:** A risk monitor *observes* instruments in a portfolio without prolonging their lifetime. When the position is closed (the \`shared_ptr\` is released), the monitor gracefully detects the object is gone.

\`\`\`cpp
std::weak_ptr<MarketData> monitor = marketDataPtr;  // doesn't extend lifetime

void checkLater() {
    if (auto md = monitor.lock()) {   // lock returns shared_ptr or nullptr
        std::cout << md->spot << std::endl;   // safe: md keeps it alive during this block
    } else {
        std::cout << "Position closed." << std::endl;
    }
}
\`\`\`

\`weak_ptr\` also breaks **circular references**: if A holds a \`shared_ptr\` to B and B holds a \`shared_ptr\` to A, neither is ever deleted. Making one of those a \`weak_ptr\` breaks the cycle.`,
    },

    // ── SECTION 13: FILL-IN-BLANK — WEAK_PTR SAFE ACCESS ────────────────────────
    {
      type: 'fill_in_blank',
      title: 'Safely access a weak_ptr with .lock()',
      instruction: 'Complete `printIfAlive()`: call `.lock()` on the `weak_ptr`, then check if the resulting `shared_ptr` is non-null before accessing the object. Print the ticker if alive, otherwise print "Position closed."',
      codeBefore: `#include <iostream>
#include <memory>
#include <string>

struct MarketData {
    std::string ticker;
    double spot;
    MarketData(std::string t, double s) : ticker(t), spot(s) {}
};

class RiskMonitor {
    std::weak_ptr<MarketData> observed_;
public:
    explicit RiskMonitor(std::weak_ptr<MarketData> wp) : observed_(wp) {}

    void printIfAlive() const {`,
      placeholder: `        auto sp = observed_.lock();  // returns shared_ptr or nullptr
        if (...) {
            std::cout << "Monitoring: " << ...->ticker
                      << " @ $" << ...->spot << std::endl;
        } else {
            std::cout << "Position closed." << std::endl;
        }`,
      solution: `        auto sp = observed_.lock();
        if (sp) {
            std::cout << "Monitoring: " << sp->ticker
                      << " @ $" << sp->spot << std::endl;
        } else {
            std::cout << "Position closed." << std::endl;
        }`,
      codeAfter: `    }
};

int main() {
    RiskMonitor* monitor = nullptr;
    {
        auto md = std::make_shared<MarketData>("AAPL", 155.0);
        monitor = new RiskMonitor(md);   // weak_ptr — doesn't extend md's lifetime
        monitor->printIfAlive();         // md is alive → prints monitoring
    }   // md destroyed here (only the shared_ptr held it)
    monitor->printIfAlive();            // md is gone → prints "Position closed."
    delete monitor;
    return 0;
}`,
      expectedOutput: 'Monitoring: AAPL',
    },

    // ── SECTION 14: FILL-IN-BLANK — CONVERT RAW TO SMART ────────────────────────
    {
      type: 'fill_in_blank',
      title: 'Convert raw pointers to the right smart pointer type',
      instruction: 'The function below leaks memory because it uses raw `new` without `delete`. Rewrite `createInstruments()` to use `std::unique_ptr` so that no manual delete is needed and no leaks occur.',
      codeBefore: `#include <iostream>
#include <memory>
#include <vector>
#include <string>

class Instrument {
public:
    virtual std::string name()  const = 0;
    virtual double      price() const = 0;
    virtual ~Instrument() = default;
};

class Stock : public Instrument {
    std::string t_; double p_;
public:
    Stock(std::string t, double p) : t_(t), p_(p) {}
    std::string name()  const override { return t_; }
    double      price() const override { return p_; }
};

// BROKEN: raw pointers leak memory
// std::vector<Instrument*> createInstruments() {
//     std::vector<Instrument*> v;
//     v.push_back(new Stock("AAPL", 155.0));
//     v.push_back(new Stock("MSFT", 380.0));
//     return v;  // caller must remember to delete each element!
// }`,
      placeholder: `// FIXED: use unique_ptr
std::vector<std::unique_ptr<Instrument>> createInstruments() {
    std::vector<std::unique_ptr<Instrument>> v;
    v.push_back(...);  // make_unique<Stock>("AAPL", 155.0)
    v.push_back(...);  // make_unique<Stock>("MSFT", 380.0)
    return v;
}`,
      solution: `std::vector<std::unique_ptr<Instrument>> createInstruments() {
    std::vector<std::unique_ptr<Instrument>> v;
    v.push_back(std::make_unique<Stock>("AAPL", 155.0));
    v.push_back(std::make_unique<Stock>("MSFT", 380.0));
    return v;
}`,
      codeAfter: `int main() {
    auto instruments = createInstruments();
    for (const auto& inst : instruments)
        std::cout << inst->name() << " $" << inst->price() << std::endl;
    // instruments auto-deleted when vector goes out of scope
    return 0;
}`,
      expectedOutput: 'AAPL $155',
    },

    // ── SECTION 15: SMART POINTER DECISION GUIDE (TEXT) ──────────────────────────
    {
      type: 'text',
      content: `## Smart Pointer Decision Guide

| Situation | Use |
|---|---|
| Single owner, no sharing needed | \`unique_ptr\` |
| Multiple subsystems share ownership | \`shared_ptr\` |
| Observe without owning / break cycle | \`weak_ptr\` |
| Performance-critical hot path with known lifetime | Raw pointer (with documented ownership) |
| Factory function returning new object | \`unique_ptr\` |
| Plugin or interface ownership transfer | \`unique_ptr\` |
| Shared config, market data, session objects | \`shared_ptr\` |

**Default rule in professional C++:**
1. Start with \`unique_ptr\` — it covers 80% of cases
2. Upgrade to \`shared_ptr\` only when you genuinely need shared ownership
3. Add \`weak_ptr\` when you need to observe without owning
4. Use raw pointers only in performance-critical inner loops where lifetime is externally managed

A codebase that follows this rule is **memory-safe by default** — you have to consciously opt out of safety, which makes unsafe code easy to spot in code review.`,
    },

    // ── SECTION 16: QUIZ — UNIQUE_PTR ADVANTAGE ──────────────────────────────────
    {
      type: 'quiz',
      question: 'What is the main advantage of `std::unique_ptr` over raw `new` / `delete`?',
      options: [
        'unique_ptr is faster than raw pointer allocation',
        'unique_ptr automatically deletes the object when it goes out of scope, eliminating memory leaks',
        'unique_ptr allows multiple owners of the same object',
        'unique_ptr only works on the stack',
      ],
      answer: 1,
      explanation:
        'unique_ptr follows RAII: the resource (heap object) is tied to the lifetime of the unique_ptr variable. When the variable goes out of scope — whether by normal return, early return, or exception — the destructor is called and `delete` is issued automatically. This makes memory leaks structurally impossible as long as you never use raw `new`.',
    },

    // ── SECTION 17: QUIZ — SHARED_PTR WHEN ───────────────────────────────────────
    {
      type: 'quiz',
      question: 'When should you prefer `shared_ptr` over `unique_ptr`?',
      options: [
        'Always — shared_ptr is always safer',
        'When multiple independent owners need to share the lifetime of one object',
        'When performance is the top priority',
        'When the object is allocated on the stack',
      ],
      answer: 1,
      explanation:
        '`unique_ptr` enforces single ownership — exactly one owner at a time. Use `shared_ptr` only when multiple unrelated parts of the program (e.g., several pricing engines sharing the same `MarketData` object) each need the object to stay alive as long as they are running. `shared_ptr`\'s atomic reference counting has real overhead, so don\'t use it "just in case".',
    },

    // ── SECTION 18: QUIZ — WHY UNIQUE_PTR IS NOT COPYABLE ────────────────────────
    {
      type: 'quiz',
      question: 'Why does `std::unique_ptr` forbid copying but allow moving?',
      options: [
        'A C++ compiler limitation — it was never implemented',
        'Copying would create two owners of the same memory; moving transfers ownership so there is still exactly one owner',
        'unique_ptr uses the heap, which does not support copying',
        'Moving is slower but safer than copying',
      ],
      answer: 1,
      explanation:
        'The invariant of `unique_ptr` is that exactly one instance owns the pointer at all times. Copying would violate this — two `unique_ptr`s pointing to the same object would both try to `delete` it when destroyed (double-free). Moving transfers ownership: the source becomes null, the destination takes over. The single-ownership invariant is maintained throughout.',
    },
  ],
}

export default lesson
