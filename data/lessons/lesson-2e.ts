import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2e',
  slug: 'references-vs-pointers',
  title: 'References, const & Move Semantics',
  subtitle: 'The three performance tools every finance developer must master',
  estimatedMinutes: 40,
  sections: [
    {
      type: 'text',
      content: `## The Problem With Pass-by-Value

In Lesson 2c we learned that C++ copies arguments by default. This is safe, but for large objects (a vector of 10,000 prices, a portfolio object) copying is **expensive**.

\`\`\`cpp
// BAD: copies the entire vector on every call
double computeAverage(std::vector<double> prices) { ... }

// Calling with 10,000 prices: allocates + copies 10,000 doubles = 80KB every call
\`\`\`

In a system making millions of function calls per second, this adds up fast.

**Three solutions:**
1. **Pass by reference (\`&\`)** — no copy, can modify the original
2. **Pass by const reference (\`const &\`)** — no copy, read-only (safest)
3. **Move semantics (\`&&\`)** — transfer ownership instead of copying`,
    },
    {
      type: 'text',
      content: `## References: Aliases

A **reference** is an alias for an existing variable. It's not a new variable — it's another name for the same memory location.

\`\`\`cpp
int  original = 42;
int& ref      = original;   // ref IS original (same memory)

ref = 100;
std::cout << original;  // prints 100 — ref and original are the same!
\`\`\`

**Key differences from pointers:**
- References cannot be null (must be initialised)
- References cannot be re-seated (always refer to the same variable)
- No \`*\` dereferencing needed — just use like a regular variable
- Cleaner syntax, safer than pointers`,
    },
    {
      type: 'code',
      title: 'Pass by reference vs pass by value',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <vector>
#include <numeric>   // std::accumulate
#include <iomanip>

// BAD: copies the entire vector (expensive!)
double avgByValue(std::vector<double> prices) {
    double sum = std::accumulate(prices.begin(), prices.end(), 0.0);
    return sum / prices.size();
}

// GOOD: reference — no copy, can modify original
void addFee(std::vector<double>& prices, double feePercent) {
    for (double& p : prices) {   // reference in range-for too!
        p *= (1.0 + feePercent / 100.0);
    }
}

// BEST: const reference — no copy, read-only (prevents accidental modification)
double avgByConstRef(const std::vector<double>& prices) {
    double sum = std::accumulate(prices.begin(), prices.end(), 0.0);
    return sum / prices.size();
}

int main() {
    std::vector<double> prices = {100.0, 102.0, 98.0, 105.0, 103.0};

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Before avg: $" << avgByConstRef(prices) << std::endl;

    addFee(prices, 0.1);  // add 0.1% fee to each price (modifies original!)
    std::cout << "After fee:  $" << avgByConstRef(prices) << std::endl;
    std::cout << "First price after fee: $" << prices[0]  << std::endl;

    return 0;
}`,
    },
    {
      type: 'callout',
      variant: 'tip',
      title: 'The golden rule for function parameters',
      content: '**Always pass large objects by `const&`** unless you need to modify them. Pass by `&` when you need to modify. Pass by value only for small types like `int`, `double`, `bool`. This rule is followed universally in professional C++ and is critical in HFT where every copy costs nanoseconds.',
    },
    {
      type: 'text',
      content: `## const: Compile-Time Protection

\`const\` marks a variable as **read-only after initialisation**. The compiler enforces this — any attempt to modify it is a compile error.

\`\`\`cpp
const double PI = 3.14159265358979;
PI = 3.0;  // COMPILE ERROR: cannot modify a const
\`\`\`

**Where const appears:**

| Usage | Meaning |
|---|---|
| \`const double x = 5.0\` | x is read-only |
| \`const double& param\` | function cannot modify the referenced object |
| \`double* const ptr\` | pointer itself is const (can't point elsewhere) |
| \`const double* ptr\` | pointed-to value is const (can't modify through ptr) |
| \`void func() const\` | method doesn't modify the object (class methods) |

In finance, \`const\` is everywhere: risk limits, rate constants, mathematical constants. It prevents accidental modifications that could cause incorrect valuations.`,
    },
    {
      type: 'code',
      title: 'const in a pricing context',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <vector>
#include <numeric>
#include <iomanip>

// Constants — never modified, compiler can optimise aggressively
const double TRADING_DAYS_PER_YEAR = 252.0;
const double BASIS_POINTS           = 0.0001;  // 1bp = 0.01%

// const& params: zero-copy, read-only access to potentially large objects
double annualisedVolatility(const std::vector<double>& dailyReturns) {
    int n = (int)dailyReturns.size();
    double mean = std::accumulate(dailyReturns.begin(), dailyReturns.end(), 0.0) / n;
    double variance = 0.0;
    for (const double& r : dailyReturns) {
        variance += (r - mean) * (r - mean);
    }
    variance /= (n - 1);
    return std::sqrt(variance * TRADING_DAYS_PER_YEAR) * 100.0;  // annualised %
}

double basisPointValue(const double& notional, const double& dv01_pct) {
    return notional * dv01_pct * BASIS_POINTS;
}

int main() {
    // Daily returns (%) — in reality comes from a price database
    std::vector<double> returns = {0.8, -0.3, 1.2, -0.5, 0.9,
                                   1.5, -1.1, 0.4, -0.2, 0.7};

    double vol = annualisedVolatility(returns);

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Annualised Volatility: " << vol << "%" << std::endl;

    // DV01: how much a bond changes per 1 basis point (0.01%) rate move
    double notional = 1'000'000.0;
    double dv01 = basisPointValue(notional, 4.5);  // 4.5% duration
    std::cout << "DV01 (1bp move on $1M): $" << dv01 << std::endl;
    std::cout << "10bp move impact:        $" << dv01 * 10 << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Move Semantics (C++11): Stealing Resources

When you have a **temporary object** that's about to be destroyed, copying it is wasteful — you can instead **move** its resources (take ownership of its internal memory) in O(1) time.

\`\`\`cpp
std::vector<double> createPrices() {
    std::vector<double> result(100000);   // huge allocation
    // ... fill it ...
    return result;   // C++ automatically moves this, no copy!
}

std::vector<double> prices = createPrices();  // no 100,000-element copy
\`\`\`

**\`std::move\`** explicitly converts an lvalue to an rvalue reference, enabling move:
\`\`\`cpp
std::vector<double> a = {1, 2, 3};
std::vector<double> b = std::move(a);  // b steals a's memory; a is now empty
\`\`\`

In HFT and risk systems that deal with large data structures, move semantics are critical for eliminating unnecessary copies.`,
    },
    {
      type: 'code',
      title: 'Move semantics in action',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <vector>
#include <chrono>
#include <numeric>

std::vector<double> buildPriceHistory(int n) {
    std::vector<double> prices(n);
    for (int i = 0; i < n; i++)
        prices[i] = 100.0 + i * 0.01;
    return prices;  // Return Value Optimisation (RVO) — compiler moves, not copies
}

void processHistory(std::vector<double>&& prices) {  // rvalue reference — takes ownership
    std::cout << "Received " << prices.size() << " prices" << std::endl;
    std::cout << "First: " << prices.front()  << std::endl;
    std::cout << "Last:  " << prices.back()   << std::endl;
}

int main() {
    const int N = 1'000'000;

    auto start = std::chrono::high_resolution_clock::now();
    std::vector<double> history = buildPriceHistory(N);
    auto end = std::chrono::high_resolution_clock::now();

    double ms = std::chrono::duration<double, std::milli>(end - start).count();
    std::cout << "Built " << N << " prices in " << ms << "ms" << std::endl;

    // Move into function — transfers ownership, no copy
    processHistory(std::move(history));
    std::cout << "After move, history size: " << history.size()
              << " (empty — ownership transferred)" << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Putting It All Together: Parameter Types Decision Tree

\`\`\`
Is the parameter a small primitive? (int, double, bool, char)
  YES → pass by value: f(double x)

Is it a large object AND the function only reads it?
  YES → pass by const reference: f(const std::vector<double>& v)

Does the function need to modify the original?
  YES → pass by reference: f(std::vector<double>& v)

Is it a temporary you want to take ownership of?
  YES → pass by rvalue reference: f(std::vector<double>&& v)
\`\`\`

Mastering this decision tree is what separates junior developers from senior C++ engineers in financial firms.`,
    },
    {
      type: 'fill_in_blank',
      title: 'Fix the expensive copy',
      instruction: 'The function below copies a large vector. Change the parameter to a `const` reference so no copy is made. Keep the function body unchanged.',
      codeBefore: `#include <iostream>
#include <vector>
#include <numeric>`,
      codeAfter: `int main() {
    std::vector<double> prices = {100.0, 105.0, 98.0, 110.0, 107.0};
    std::cout << "Max: " << maxPrice(prices) << std::endl;
    return 0;
}`,
      placeholder: `double maxPrice(/* fix this parameter */ std::vector<double> prices) {
    double max = prices[0];
    for (const double& p : prices)
        if (p > max) max = p;
    return max;
}`,
      solution: `double maxPrice(const std::vector<double>& prices) {
    double max = prices[0];
    for (const double& p : prices)
        if (p > max) max = p;
    return max;
}`,
      expectedOutput: 'Max: 110',
    },
    {
      type: 'trace',
      title: 'Trace reference vs value',
      code: `#include <iostream>

void byValue(int x)   { x = 99; }
void byRef  (int& x)  { x = 99; }

int main() {
    int a = 10, b = 20;
    byValue(a);
    byRef(b);
    std::cout << a << std::endl;
    std::cout << b << std::endl;
    return 0;
}`,
      answer: `10\n99`,
      hint: '`byValue` gets a copy of a, so the original a is unchanged. `byRef` gets a reference to b, so the original b IS changed.',
    },
    {
      type: 'quiz',
      question: 'What is the difference between `void f(std::vector<double> v)` and `void f(const std::vector<double>& v)`?',
      options: [
        'They are identical — the compiler optimises them to the same code',
        'The second avoids copying the vector; the function gets read-only access to the original',
        'The first is faster because no reference overhead',
        'The second cannot access the vector\'s elements',
      ],
      answer: 1,
      explanation: 'The first signature copies the entire vector (expensive for large vectors — allocates memory and copies every element). The second passes a const reference: zero copying, the function reads directly from the original. This is the preferred pattern in production C++.',
    },
    {
      type: 'quiz',
      question: 'When should you use `std::move`?',
      options: [
        'To move variables to a different file',
        'When transferring ownership of a resource from a variable you no longer need — avoids a copy',
        'To speed up integer arithmetic',
        'To move a pointer to a different address',
      ],
      answer: 1,
      explanation: '`std::move` casts to an rvalue reference, enabling the move constructor/assignment to "steal" the resource (e.g., a vector\'s internal buffer) instead of copying it. After moving, the source is left in a valid but unspecified state (usually empty).',
    },
    {
      type: 'quiz',
      question: 'What does `const double& rate` as a function parameter guarantee?',
      options: [
        'The parameter cannot be a reference',
        'The function cannot modify `rate`, and no copy of it is made',
        'The function can modify `rate` but not copy it',
        '`rate` must be a pointer',
      ],
      answer: 1,
      explanation: '`const` prevents modification; `&` prevents copying. Together, `const T&` is the canonical "read-only, zero-copy" parameter — the best choice for any object larger than a few bytes when the function only reads the data.',
    },
  ],
}

export default lesson
