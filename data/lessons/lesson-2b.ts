import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2b',
  slug: 'control-flow',
  title: 'Control Flow',
  subtitle: 'if/else, for, while, switch — the logic engine of your programs',
  estimatedMinutes: 35,
  sections: [
    {
      type: 'text',
      content: `## Why Control Flow?

Every useful program makes decisions and repeats actions. In finance:
- **Should I buy or sell?** → \`if/else\`
- **Process each trade in a list** → \`for\` loop
- **Keep running until market closes** → \`while\` loop
- **Handle different order types** → \`switch\`

These four constructs are the skeleton of every trading algorithm ever written.`,
    },
    {
      type: 'text',
      content: `## if / else if / else

The most fundamental decision-making tool. The condition inside \`()\` must evaluate to \`true\` or \`false\`.

\`\`\`cpp
if (condition1) {
    // runs when condition1 is true
} else if (condition2) {
    // runs when condition1 is false AND condition2 is true
} else {
    // runs when ALL conditions above are false
}
\`\`\`

**Comparison operators:** \`==\` (equal), \`!=\` (not equal), \`<\`, \`>\`, \`<=\`, \`>=\`

**Logical operators:** \`&&\` (AND), \`||\` (OR), \`!\` (NOT)`,
    },
    {
      type: 'callout',
      variant: 'mistake',
      title: '= vs ==',
      content: '`if (x = 5)` **assigns** 5 to x (always true!). `if (x == 5)` **compares** x to 5. This is one of the most common C++ bugs. Many programmers write `if (5 == x)` to get a compile error if they accidentally use `=` instead of `==`.',
    },
    {
      type: 'code',
      title: 'Trading signal with if/else if/else',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>

int main() {
    double currentPrice  = 148.50;
    double movingAverage = 152.00;
    double rsiValue      = 28.0;    // RSI < 30 = oversold

    std::string signal = "HOLD";

    // Multi-condition signal
    if (currentPrice < movingAverage && rsiValue < 30) {
        signal = "STRONG BUY";        // price below MA AND oversold
    } else if (currentPrice < movingAverage) {
        signal = "BUY";               // price below MA
    } else if (currentPrice > movingAverage * 1.05) {
        signal = "SELL";              // price >5% above MA
    } else {
        signal = "HOLD";
    }

    std::cout << "Price:     $" << currentPrice  << std::endl;
    std::cout << "MA(50):    $" << movingAverage << std::endl;
    std::cout << "RSI:        " << rsiValue      << std::endl;
    std::cout << "Signal:     " << signal        << std::endl;

    // Ternary operator: shorthand for simple if/else
    std::string trend = (currentPrice > movingAverage) ? "BULLISH" : "BEARISH";
    std::cout << "Trend:      " << trend << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## The for Loop

Use \`for\` when you know **how many times** to repeat.

\`\`\`cpp
for (initialise; condition; update) {
    // body
}
\`\`\`

1. **Initialise** runs once at the start (e.g. \`int i = 0\`)
2. **Condition** is checked before each iteration — if false, loop ends
3. **Update** runs after each iteration (e.g. \`i++\`)

**Common patterns:**
- Count up: \`for (int i = 0; i < n; i++)\`
- Count down: \`for (int i = n-1; i >= 0; i--)\`
- Step by 2: \`for (int i = 0; i < n; i += 2)\``,
    },
    {
      type: 'code',
      title: 'for loop — computing a moving average',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <iomanip>

int main() {
    double prices[] = {148.0, 150.5, 151.2, 149.8, 153.4,
                       155.1, 154.0, 156.7, 157.3, 159.0};
    int    n        = 10;
    int    window   = 3;  // 3-day moving average

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Day | Price  | MA(3)" << std::endl;
    std::cout << "----|--------|------" << std::endl;

    for (int i = 0; i < n; i++) {
        // Calculate moving average (only once we have enough data)
        if (i >= window - 1) {
            double sum = 0.0;
            for (int j = i - window + 1; j <= i; j++) {
                sum += prices[j];
            }
            double ma = sum / window;
            printf("%3d | %6.2f | %6.2f\n", i + 1, prices[i], ma);
        } else {
            printf("%3d | %6.2f | --\n", i + 1, prices[i]);
        }
    }
    return 0;
}`,
    },
    {
      type: 'fill_in_blank',
      title: 'Sum a price array',
      instruction: 'Write a `for` loop that sums all prices in the array, then prints the average.',
      codeBefore: `#include <iostream>
#include <iomanip>

int main() {
    double prices[] = {100.0, 102.5, 98.0, 105.0, 103.5};
    int    n        = 5;
    double sum      = 0.0;`,
      codeAfter: `    double average = sum / n;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Average price: $" << average << std::endl;
    return 0;
}`,
      placeholder: `    for (int i = 0; i < n; i++) {
        sum += ...;
    }`,
      solution: `    for (int i = 0; i < n; i++) {
        sum += prices[i];
    }`,
      expectedOutput: 'Average price: $101.80',
    },
    {
      type: 'text',
      content: `## The while Loop

Use \`while\` when you don't know in advance how many iterations you need — you loop until a condition becomes false.

\`\`\`cpp
while (condition) {
    // runs as long as condition is true
}
\`\`\`

**do-while** runs the body at least once before checking:
\`\`\`cpp
do {
    // always runs at least once
} while (condition);
\`\`\`

In finance, \`while\` is common for:
- Polling a market data feed until new data arrives
- Processing orders until the queue is empty
- Converging numerical methods (e.g. Newton's method for implied volatility)`,
    },
    {
      type: 'code',
      title: 'while loop — Newton\'s method for square root',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

// Newton's method: x_{n+1} = (x_n + S/x_n) / 2
// Used in finance: implied volatility solvers use similar iterative methods
double mySqrt(double S) {
    double x     = S / 2.0;   // initial guess
    double prev  = 0.0;
    int    iters = 0;

    while (std::abs(x - prev) > 1e-10) {   // converge to 10 decimal places
        prev = x;
        x    = (x + S / x) / 2.0;
        iters++;
    }

    std::cout << "Converged in " << iters << " iterations" << std::endl;
    return x;
}

int main() {
    std::cout << std::fixed << std::setprecision(10);

    double result = mySqrt(2.0);
    std::cout << "sqrt(2) = " << result << std::endl;
    std::cout << "std::sqrt(2) = " << std::sqrt(2.0) << std::endl;

    result = mySqrt(150.75);  // square root of a stock price
    std::cout << "sqrt(150.75) = " << result << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## The switch Statement

\`switch\` is a clean way to handle multiple specific values of one variable. It's faster than a chain of \`if/else if\` for many branches.

\`\`\`cpp
switch (variable) {
    case value1:
        // code
        break;   // <-- IMPORTANT: must break or execution "falls through"
    case value2:
        // code
        break;
    default:
        // runs if no case matches
}
\`\`\``,
    },
    {
      type: 'callout',
      variant: 'mistake',
      title: 'Forgetting break',
      content: 'If you forget `break`, C++ "falls through" to the next case and executes it too — even if it didn\'t match! This is a classic bug. Always add `break` unless fall-through is intentional.',
    },
    {
      type: 'code',
      title: 'switch — handling order types',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>

int main() {
    char orderType = 'L';  // L=Limit, M=Market, S=Stop, T=Stop-Limit

    switch (orderType) {
        case 'L':
            std::cout << "LIMIT order: executes at specified price or better" << std::endl;
            std::cout << "  -> Rests in order book until matched" << std::endl;
            break;
        case 'M':
            std::cout << "MARKET order: executes immediately at best price" << std::endl;
            std::cout << "  -> May get poor price in illiquid market" << std::endl;
            break;
        case 'S':
            std::cout << "STOP order: becomes market order when price hits stop" << std::endl;
            break;
        case 'T':
            std::cout << "STOP-LIMIT: becomes limit order when price hits stop" << std::endl;
            break;
        default:
            std::cout << "Unknown order type: " << orderType << std::endl;
    }

    // Range-based decisions still need if/else (switch only handles exact values)
    int rsi = 25;
    std::string zone;
    if      (rsi < 30)  zone = "Oversold";
    else if (rsi > 70)  zone = "Overbought";
    else                zone = "Neutral";
    std::cout << "RSI " << rsi << ": " << zone << std::endl;

    return 0;
}`,
    },
    {
      type: 'trace',
      title: 'Trace a loop with break',
      code: `#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 10; i++) {
        if (i == 4) break;
        total += i;
    }
    std::cout << total << std::endl;
    return 0;
}`,
      answer: `6`,
      hint: 'The loop runs i=1,2,3 then breaks at i=4. What is 1+2+3?',
    },
    {
      type: 'trace',
      title: 'Trace continue in a loop',
      code: `#include <iostream>

int main() {
    for (int i = 1; i <= 5; i++) {
        if (i == 3) continue;
        std::cout << i << std::endl;
    }
    return 0;
}`,
      answer: `1\n2\n4\n5`,
      hint: '`continue` skips the rest of the loop body for that iteration and goes to the next one.',
    },
    {
      type: 'fill_in_blank',
      title: 'Find the maximum price',
      instruction: 'Write a for loop that finds the maximum price in the array and stores it in `maxPrice`.',
      codeBefore: `#include <iostream>
#include <iomanip>

int main() {
    double prices[] = {101.2, 98.5, 115.3, 108.7, 103.0};
    int    n        = 5;
    double maxPrice = prices[0];`,
      codeAfter: `    std::cout << std::fixed << std::setprecision(1);
    std::cout << "Max price: $" << maxPrice << std::endl;
    return 0;
}`,
      placeholder: `    for (int i = 1; i < n; i++) {
        if (prices[i] > ...) {
            maxPrice = ...;
        }
    }`,
      solution: `    for (int i = 1; i < n; i++) {
        if (prices[i] > maxPrice) {
            maxPrice = prices[i];
        }
    }`,
      expectedOutput: 'Max price: $115.3',
    },
    {
      type: 'quiz',
      question: 'What happens when you forget `break` in a switch case?',
      options: [
        'The program crashes',
        'Execution falls through to the next case and runs it too',
        'The compiler gives an error',
        'The switch exits immediately',
      ],
      answer: 1,
      explanation: 'Fall-through is a feature (sometimes used intentionally), but forgetting break by accident is a very common bug. Without break, C++ continues executing the next case\'s code regardless of whether it matched.',
    },
    {
      type: 'quiz',
      question: 'What does `continue` do inside a for loop?',
      options: [
        'Exits the loop immediately',
        'Skips the rest of the current iteration and moves to the next one',
        'Restarts the loop from i=0',
        'Pauses execution for one second',
      ],
      answer: 1,
      explanation: '`continue` jumps to the update step (i++) of the for loop, skipping any remaining code in the current iteration body. `break` would exit the loop entirely.',
    },
    {
      type: 'quiz',
      question: 'When should you use `while` instead of `for`?',
      options: [
        'When you need to iterate over an array',
        'When the number of iterations is not known in advance — loop until a condition changes',
        'When you want to run the body at least once',
        '`while` and `for` are identical and interchangeable',
      ],
      answer: 1,
      explanation: '`for` is cleaner when you know the count upfront. `while` is better when you loop until something happens — e.g., "keep polling until new market data arrives" or "keep iterating until the algorithm converges".',
    },
  ],
}

export default lesson
