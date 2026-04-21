import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2c',
  slug: 'functions-deep-dive',
  title: 'Functions',
  subtitle: 'Write once, reuse everywhere — the building blocks of every financial model',
  estimatedMinutes: 35,
  sections: [
    {
      type: 'text',
      content: `## What Is a Function?

A function is a **named, reusable block of code** that takes inputs (**parameters**), does work, and optionally returns an output (**return value**).

\`\`\`cpp
return_type functionName(parameter_type param1, parameter_type param2) {
    // function body
    return value;  // must match return_type
}
\`\`\`

**Why functions matter in finance:**
- You write the Black-Scholes formula once and call it 10,000 times per second
- Breaking logic into named functions makes code **readable** and **testable**
- A bug fix in one function automatically fixes every place it's called`,
    },
    {
      type: 'code',
      title: 'Your first financial functions',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

// Function declarations — these tell the compiler functions exist
// before they're called in main()
double simpleInterest(double principal, double rate, double years);
double compoundInterest(double principal, double rate, int n, double years);
double presentValue(double futureValue, double rate, double years);

int main() {
    std::cout << std::fixed << std::setprecision(2);

    double p = 10000.0, r = 0.05, t = 3.0;

    std::cout << "Principal: $" << p << " | Rate: " << r * 100 << "% | Years: " << t << "\n\n";
    std::cout << "Simple interest:    $" << simpleInterest(p, r, t)        << std::endl;
    std::cout << "Monthly compound:   $" << compoundInterest(p, r, 12, t)  << std::endl;
    std::cout << "Daily compound:     $" << compoundInterest(p, r, 365, t) << std::endl;
    std::cout << "PV of $12000 in 3y: $" << presentValue(12000.0, r, t)   << std::endl;

    return 0;
}

// Function definitions below main
double simpleInterest(double principal, double rate, double years) {
    return principal * (1.0 + rate * years);
}

double compoundInterest(double principal, double rate, int n, double years) {
    return principal * std::pow(1.0 + rate / n, n * years);
}

double presentValue(double futureValue, double rate, double years) {
    return futureValue / std::pow(1.0 + rate, years);
}`,
    },
    {
      type: 'callout',
      variant: 'tip',
      title: 'Forward declarations',
      content: 'C++ reads files top-to-bottom. If you call a function before it\'s defined, you need a **forward declaration** (just the signature, ending with `;`) above `main`. In larger projects this goes in **header files** (`.h` / `.hpp`).',
    },
    {
      type: 'text',
      content: `## Parameters: Pass by Value

By default, C++ **copies** the argument into the function's local parameter. Changes to the parameter inside the function do NOT affect the caller's variable.

\`\`\`cpp
void addFee(double price) {
    price += 5.0;          // only changes the local copy
    std::cout << price;    // prints original + 5
}

int main() {
    double p = 100.0;
    addFee(p);
    std::cout << p;  // still 100.0 — unchanged!
}
\`\`\`

This is safe but can be slow for large objects (imagine copying a 10,000-row data structure). We'll fix this in Lesson 2e with references.`,
    },
    {
      type: 'text',
      content: `## Default Parameters

You can give parameters a **default value** — the caller can omit them.

\`\`\`cpp
double bondPrice(double face, double coupon, double ytm, int years = 10) {
    // 'years' defaults to 10 if not provided
}

bondPrice(1000.0, 0.05, 0.045);       // uses years=10
bondPrice(1000.0, 0.05, 0.045, 5);   // uses years=5
\`\`\`

In financial libraries, default parameters are used constantly — e.g., defaulting to annual compounding, or to the current risk-free rate.`,
    },
    {
      type: 'text',
      content: `## Function Overloading

C++ lets you have **multiple functions with the same name** as long as their parameter lists differ. The compiler picks the right one based on the argument types.

\`\`\`cpp
double returns(double priceNow, double priceThen);    // decimal prices
double returns(int    priceNow, int    priceThen);    // integer prices
\`\`\`

This is powerful for building intuitive APIs — callers don't need to remember different names for the same conceptual operation.`,
    },
    {
      type: 'code',
      title: 'Default params + overloading + void functions',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <string>
#include <iomanip>

// Default parameter: compounding defaults to annual (n=1)
double futureValue(double principal, double rate, double years, int n = 1) {
    return principal * std::pow(1.0 + rate / n, n * years);
}

// Overloaded: percentage return from two prices
double calcReturn(double priceBuy, double priceSell) {
    return (priceSell - priceBuy) / priceBuy * 100.0;
}
double calcReturn(double priceBuy, double priceSell, double dividend) {
    return (priceSell - priceBuy + dividend) / priceBuy * 100.0;
}

// void function: returns nothing, just prints
void printSeparator(char c = '-', int width = 40) {
    for (int i = 0; i < width; i++) std::cout << c;
    std::cout << std::endl;
}

int main() {
    std::cout << std::fixed << std::setprecision(2);

    printSeparator('=');
    std::cout << "FV annual:   $" << futureValue(1000, 0.06, 5)      << std::endl;
    std::cout << "FV monthly:  $" << futureValue(1000, 0.06, 5, 12)  << std::endl;
    std::cout << "FV daily:    $" << futureValue(1000, 0.06, 5, 365) << std::endl;
    printSeparator();

    std::cout << "Price return: " << calcReturn(100.0, 115.0)       << "%" << std::endl;
    std::cout << "Total return: " << calcReturn(100.0, 115.0, 3.0)  << "%" << std::endl;
    printSeparator();

    return 0;
}`,
    },
    {
      type: 'fill_in_blank',
      title: 'Write a percent change function',
      instruction: 'Write a function called `pctChange` that takes `oldVal` and `newVal` (both doubles) and returns the percentage change: `(newVal - oldVal) / oldVal * 100`.',
      codeBefore: `#include <iostream>
#include <iomanip>`,
      codeAfter: `int main() {
    std::cout << std::fixed << std::setprecision(2);
    std::cout << pctChange(100.0, 115.0) << "%" << std::endl;  // 15.00%
    std::cout << pctChange(200.0, 180.0) << "%" << std::endl;  // -10.00%
    return 0;
}`,
      placeholder: `double pctChange(double oldVal, double newVal) {
    return ...;
}`,
      solution: `double pctChange(double oldVal, double newVal) {
    return (newVal - oldVal) / oldVal * 100.0;
}`,
      expectedOutput: '15.00%\n-10.00%',
    },
    {
      type: 'text',
      content: `## The Call Stack

Every function call pushes a **stack frame** onto the call stack. When the function returns, its frame is popped. This is why local variables disappear when a function ends.

\`\`\`
main() calls calcReturn()
  calcReturn() calls nothing
  calcReturn() returns → frame destroyed
main() continues
\`\`\`

In HFT, deep call stacks are avoided because each function call has a small overhead. Time-critical code paths are often **inlined** by the compiler (or explicitly with \`inline\`), which copies the function body directly into the call site.`,
    },
    {
      type: 'text',
      content: `## Recursive Functions

A function that calls itself. Each recursive call gets its own stack frame.

Classic example: **factorial** (used in combinatorics for options Greeks).

Every recursive function needs:
1. A **base case** (stop condition)
2. A **recursive case** that moves toward the base case`,
    },
    {
      type: 'code',
      title: 'Recursion — factorial and Fibonacci',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>

// n! = n * (n-1) * ... * 1
// Used in: binomial coefficient C(n,k) for options pricing
long long factorial(int n) {
    if (n <= 1) return 1;        // base case
    return n * factorial(n - 1); // recursive case
}

// Binomial coefficient: C(n, k) = n! / (k! * (n-k)!)
// Number of ways to choose k items from n — used in binomial trees
long long binomial(int n, int k) {
    return factorial(n) / (factorial(k) * factorial(n - k));
}

int main() {
    for (int n = 0; n <= 10; n++) {
        std::cout << n << "! = " << factorial(n) << std::endl;
    }
    std::cout << std::endl;
    std::cout << "C(10,3) = " << binomial(10, 3) << " (ways to pick 3 from 10)" << std::endl;
    std::cout << "C(5,2)  = " << binomial(5, 2)  << std::endl;

    return 0;
}`,
    },
    {
      type: 'trace',
      title: 'Trace a function call',
      code: `#include <iostream>

int double_it(int x) {
    return x * 2;
}

int add(int a, int b) {
    return a + b;
}

int main() {
    int x = 3;
    int y = double_it(x);
    int z = add(y, x);
    std::cout << z << std::endl;
    return 0;
}`,
      answer: `9`,
      hint: 'Step through: y = double_it(3) = 6, then z = add(6, 3) = 9.',
    },
    {
      type: 'fill_in_blank',
      title: 'Write a bond coupon payment function',
      instruction: 'Write a function `couponPayment(faceValue, couponRate)` that returns the annual coupon payment. Then call it with face=$1000, rate=4.5%.',
      codeBefore: `#include <iostream>
#include <iomanip>`,
      codeAfter: `int main() {
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Annual coupon: $" << couponPayment(1000.0, 0.045) << std::endl;
    std::cout << "Annual coupon: $" << couponPayment(5000.0, 0.06)  << std::endl;
    return 0;
}`,
      placeholder: `double couponPayment(double faceValue, double couponRate) {
    return ...;
}`,
      solution: `double couponPayment(double faceValue, double couponRate) {
    return faceValue * couponRate;
}`,
      expectedOutput: 'Annual coupon: $45.00\nAnnual coupon: $300.00',
    },
    {
      type: 'quiz',
      question: 'What is a "forward declaration" in C++?',
      options: [
        'A variable declared before it\'s initialized',
        'Just the function signature (no body), allowing calls before the full definition',
        'A declaration inside a for loop',
        'A pointer to a function',
      ],
      answer: 1,
      explanation: 'A forward declaration tells the compiler a function\'s name, return type, and parameter types without providing the body. This lets you call the function before its full definition appears in the file.',
    },
    {
      type: 'quiz',
      question: 'What does "pass by value" mean?',
      options: [
        'The function receives the original variable directly',
        'The function receives a copy — changes inside don\'t affect the caller',
        'The value is passed through a global variable',
        'The function returns the value',
      ],
      answer: 1,
      explanation: 'Pass by value creates a copy of the argument. Modifications inside the function only affect the local copy. The caller\'s variable is unchanged. We\'ll see pass by reference (using &) in Lesson 2e which avoids the copy.',
    },
    {
      type: 'quiz',
      question: 'Two functions `calcReturn(double, double)` and `calcReturn(double, double, double)` share the same name. What is this called?',
      options: [
        'Function overriding',
        'Function overloading',
        'A compile error — functions cannot share names',
        'Polymorphism',
      ],
      answer: 1,
      explanation: 'Function overloading allows multiple functions with the same name as long as their parameter lists differ in type or count. The compiler resolves which one to call based on the arguments provided.',
    },
  ],
}

export default lesson
