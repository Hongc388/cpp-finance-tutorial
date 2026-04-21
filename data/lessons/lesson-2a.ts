import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2a',
  slug: 'types-variables-io',
  title: 'Types, Variables & I/O',
  subtitle: 'How C++ stores data and talks to the screen',
  estimatedMinutes: 30,
  sections: [
    {
      type: 'text',
      content: `## What is a Variable?

A **variable** is a named box in memory that holds a value. Before you use a variable in C++, you must declare it — telling the compiler both its **name** and its **type**.

\`\`\`cpp
type name = value;
\`\`\`

Unlike Python, C++ is **statically typed**: once you declare a variable as \`int\`, it can only hold integers. This strictness allows the compiler to generate faster, safer code.`,
    },
    {
      type: 'callout',
      variant: 'info',
      title: 'Why types matter',
      content: 'C++ knows at compile time exactly how many bytes each variable occupies in memory. An `int` is 4 bytes, a `double` is 8 bytes. This means the generated machine code has zero runtime overhead for figuring out types — unlike Python.',
    },
    {
      type: 'text',
      content: `## The Core Types

| Type | Size | Range / Use | Example |
|---|---|---|---|
| \`int\` | 4 bytes | −2 billion to +2 billion | \`int count = 42;\` |
| \`long long\` | 8 bytes | Very large integers | \`long long shares = 15'000'000'000LL;\` |
| \`double\` | 8 bytes | Decimal numbers (15 sig. digits) | \`double price = 150.75;\` |
| \`float\` | 4 bytes | Decimal, less precise | Rarely used in finance |
| \`bool\` | 1 byte | \`true\` or \`false\` only | \`bool isOpen = true;\` |
| \`char\` | 1 byte | A single character | \`char grade = 'A';\` |
| \`std::string\` | varies | Text (needs \`#include <string>\`) | \`std::string name = "AAPL";\` |

> **Finance note:** Always use \`double\` (not \`float\`) for prices and rates. \`float\` has only ~7 significant digits — not enough for financial calculations.`,
    },
    {
      type: 'code',
      title: 'Declaring and printing variables',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>

int main() {
    // Integer types
    int    shares    = 500;
    long long bigNum = 15'000'000'000LL;  // apostrophe = digit separator

    // Floating-point
    double  price     = 150.75;
    double  interestRate = 0.045;   // 4.5%

    // Boolean
    bool    marketOpen = true;

    // Character and string
    char    side   = 'B';           // B = Buy, S = Sell
    std::string ticker = "AAPL";

    // Print each one
    std::cout << "Ticker:   " << ticker      << std::endl;
    std::cout << "Side:     " << side        << std::endl;
    std::cout << "Shares:   " << shares      << std::endl;
    std::cout << "Price:    " << price       << std::endl;
    std::cout << "Rate:     " << interestRate << std::endl;
    std::cout << "Market:   " << (marketOpen ? "OPEN" : "CLOSED") << std::endl;
    std::cout << "Big num:  " << bigNum      << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## std::cout and std::endl

\`std::cout\` (pronounced "see-out") sends output to the terminal.

- \`<<\` is the **insertion operator** — think of it as "send this to the output stream"
- \`std::endl\` ends the current line (equivalent to pressing Enter)
- You can chain multiple \`<<\` on one line

\`\`\`cpp
std::cout << "Hello" << " " << "World" << std::endl;
//  outputs: Hello World
\`\`\`

The prefix \`std::\` is the **namespace**. Everything from the C++ standard library lives in the \`std\` namespace. You will see it everywhere.`,
    },
    {
      type: 'callout',
      variant: 'tip',
      title: 'using namespace std',
      content: 'You may see `using namespace std;` at the top of files, which lets you write `cout` instead of `std::cout`. In professional finance code this is usually **avoided** — it can cause naming conflicts in large codebases. Get used to writing `std::` explicitly.',
    },
    {
      type: 'text',
      content: `## Reading Input with std::cin

\`std::cin\` (pronounced "see-in") reads from the keyboard.
\`>>\` is the **extraction operator** — pulls data from the input stream into a variable.

\`\`\`cpp
int shares;
std::cout << "Enter number of shares: ";
std::cin >> shares;
std::cout << "You entered: " << shares << std::endl;
\`\`\``,
    },
    {
      type: 'code',
      title: 'Arithmetic and type conversion',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <iomanip>  // for std::fixed, std::setprecision

int main() {
    double stockPrice = 153.45;
    int    shares     = 300;

    // C++ automatically promotes int to double when mixed with double
    double tradeValue = stockPrice * shares;  // 300 becomes 300.0 automatically

    // Integer division: both sides int -> result is also int (truncated!)
    int totalCost = 1000;
    int numItems  = 3;
    int avgInt    = totalCost / numItems;        // = 333 (not 333.33)
    double avgDbl = (double)totalCost / numItems; // = 333.33 (cast first)

    std::cout << std::fixed << std::setprecision(2);  // 2 decimal places
    std::cout << "Trade value:    $" << tradeValue << std::endl;
    std::cout << "Integer div:    "  << avgInt     << std::endl;
    std::cout << "Float div:      "  << avgDbl     << std::endl;

    // Compound arithmetic
    double commission = tradeValue * 0.001;   // 0.1% commission
    double netCost    = tradeValue + commission;
    std::cout << "Net cost:       $" << netCost    << std::endl;
    std::cout << "Commission:     $" << commission << std::endl;

    return 0;
}`,
    },
    {
      type: 'callout',
      variant: 'mistake',
      title: 'Integer division gotcha',
      content: '`7 / 2` in C++ equals `3`, not `3.5`. When **both** operands are integers, C++ does integer division and discards the remainder. To get a decimal result, cast at least one operand to `double`: `(double)7 / 2` = `3.5`. This is a very common source of bugs in financial calculations.',
    },
    {
      type: 'text',
      content: `## Naming Variables

Good variable names make code self-documenting. In finance code especially, clarity is critical — unclear names in trading systems have caused real bugs.

**Rules (required):**
- Must start with a letter or underscore
- Can contain letters, digits, underscores
- Case-sensitive (\`price\` ≠ \`Price\`)
- Cannot be a keyword (\`int\`, \`if\`, \`return\`, etc.)

**Conventions (recommended in professional C++):**
- \`camelCase\` for local variables: \`stockPrice\`, \`sharesOwned\`
- \`UPPER_SNAKE_CASE\` for constants: \`MAX_POSITION_SIZE\`
- \`PascalCase\` for class names: \`OrderBook\`, \`RiskEngine\``,
    },
    {
      type: 'fill_in_blank',
      title: 'Declare a portfolio value variable',
      instruction: 'Declare a `double` variable named `portfolioValue` and set it to 250000.50. Then print it with 2 decimal places.',
      codeBefore: `#include <iostream>
#include <iomanip>

int main() {`,
      codeAfter: `    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Portfolio: $" << portfolioValue << std::endl;
    return 0;
}`,
      placeholder: `    double portfolioValue = ...`,
      solution: `    double portfolioValue = 250000.50;`,
      expectedOutput: 'Portfolio: $250000.50',
    },
    {
      type: 'fill_in_blank',
      title: 'Calculate trade cost',
      instruction: 'You bought 200 shares at $75.30 each. Calculate the total cost and print it.',
      codeBefore: `#include <iostream>
#include <iomanip>

int main() {
    int    shares = 200;
    double pricePerShare = 75.30;`,
      codeAfter: `    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Total cost: $" << totalCost << std::endl;
    return 0;
}`,
      placeholder: `    double totalCost = ...`,
      solution: `    double totalCost = shares * pricePerShare;`,
      expectedOutput: 'Total cost: $15060.00',
    },
    {
      type: 'trace',
      title: 'Integer division in a trade',
      code: `#include <iostream>

int main() {
    int totalBudget = 10000;
    int sharePrice  = 150;
    int sharesBought = totalBudget / sharePrice;
    int moneyLeft    = totalBudget % sharePrice;  // % = remainder

    std::cout << sharesBought << std::endl;
    std::cout << moneyLeft    << std::endl;
    return 0;
}`,
      answer: `66\n100`,
      hint: '10000 ÷ 150 = 66 remainder 100. The % operator gives the remainder.',
    },
    {
      type: 'quiz',
      question: 'What is the value of `result` after: `int result = 7 / 2;`',
      options: ['3.5', '3', '4', '3.0'],
      answer: 1,
      explanation: 'Integer division truncates toward zero. 7/2 = 3 remainder 1, so the result is 3. To get 3.5 you need at least one double: (double)7 / 2.',
    },
    {
      type: 'quiz',
      question: 'Which type should you use to store a stock price like $150.75?',
      options: ['int', 'char', 'double', 'bool'],
      answer: 2,
      explanation: '`double` is an 8-byte floating-point type with ~15 significant digits — ideal for prices and rates. `float` has only ~7 digits (too imprecise for finance), and `int` cannot represent decimals.',
    },
    {
      type: 'quiz',
      question: 'What does `std::` mean before `cout` and `string`?',
      options: [
        'It means "standard error"',
        'It is the standard library namespace — it prevents name collisions',
        'It is a special function call syntax',
        'It stands for "static"',
      ],
      answer: 1,
      explanation: '`std::` is the namespace qualifier for the C++ Standard Library. Namespaces group related names and prevent conflicts. Without it, the compiler doesn\'t know which `cout` you mean if multiple libraries define the same name.',
    },
  ],
}

export default lesson
