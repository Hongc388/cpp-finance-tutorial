import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2d',
  slug: 'arrays-strings-pointers',
  title: 'Arrays, Strings & Pointers',
  subtitle: 'How C++ stores collections of data and where they live in memory',
  estimatedMinutes: 40,
  sections: [
    {
      type: 'text',
      content: `## Arrays: Fixed-Size Sequences

An array is a **contiguous block of memory** holding multiple values of the same type.

\`\`\`cpp
double prices[5];            // declares array of 5 doubles (uninitialised)
double prices[5] = {100, 102, 98, 105, 103};  // declare + initialise
int n = 5;
\`\`\`

- Indexed from **0** to **n-1** (0-based indexing)
- \`prices[0]\` = first element, \`prices[4]\` = last element of a 5-element array
- Size must be known at compile time for stack arrays

> **Finance use:** Price history, return series, covariance matrices.`,
    },
    {
      type: 'callout',
      variant: 'mistake',
      title: 'Out-of-bounds access',
      content: 'Accessing `prices[5]` on a 5-element array (valid indices: 0–4) is **undefined behavior** — the program may crash, corrupt memory, or silently produce wrong results. C++ does not check array bounds for you. In production financial code, this has caused real system crashes.',
    },
    {
      type: 'code',
      title: 'Array operations — price statistics',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

int main() {
    double prices[] = {148.0, 150.5, 152.1, 149.3, 153.8, 155.2, 154.0};
    int n = 7;

    // --- Mean ---
    double sum = 0.0;
    for (int i = 0; i < n; i++) sum += prices[i];
    double mean = sum / n;

    // --- Standard Deviation (volatility) ---
    double sumSq = 0.0;
    for (int i = 0; i < n; i++) {
        double diff = prices[i] - mean;
        sumSq += diff * diff;
    }
    double stddev = std::sqrt(sumSq / (n - 1));  // sample std dev

    // --- Min / Max ---
    double minP = prices[0], maxP = prices[0];
    for (int i = 1; i < n; i++) {
        if (prices[i] < minP) minP = prices[i];
        if (prices[i] > maxP) maxP = prices[i];
    }

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Mean:    $" << mean   << std::endl;
    std::cout << "Std Dev:  " << stddev << " (volatility proxy)" << std::endl;
    std::cout << "Min:     $" << minP   << std::endl;
    std::cout << "Max:     $" << maxP   << std::endl;
    std::cout << "Range:   $" << maxP - minP << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## 2D Arrays: Matrices

A 2D array stores data in rows and columns — perfect for covariance matrices and portfolio data.

\`\`\`cpp
double matrix[rows][cols];
matrix[row][col] = value;
\`\`\`

\`\`\`cpp
// A 3×3 covariance matrix for AAPL, MSFT, GOOGL
double cov[3][3] = {
    {0.04, 0.02, 0.015},   // AAPL row
    {0.02, 0.05, 0.018},   // MSFT row
    {0.015, 0.018, 0.06}   // GOOGL row
};
\`\`\``,
    },
    {
      type: 'code',
      title: '2D array — covariance matrix',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>
#include <string>

int main() {
    // Portfolio: AAPL, MSFT, GOOGL
    std::string names[] = {"AAPL", "MSFT", "GOOGL"};
    double weights[] = {0.4, 0.35, 0.25};  // portfolio weights

    // Annualised covariance matrix (3x3)
    double cov[3][3] = {
        {0.0400, 0.0200, 0.0150},
        {0.0200, 0.0500, 0.0180},
        {0.0150, 0.0180, 0.0600}
    };

    // Print covariance matrix
    std::cout << "Covariance Matrix:" << std::endl;
    std::cout << std::fixed << std::setprecision(4);
    std::cout << "        ";
    for (int j = 0; j < 3; j++) std::cout << names[j] << "   ";
    std::cout << std::endl;

    for (int i = 0; i < 3; i++) {
        std::cout << names[i] << "  ";
        for (int j = 0; j < 3; j++) {
            std::cout << cov[i][j] << " ";
        }
        std::cout << std::endl;
    }

    // Portfolio variance = w^T * Cov * w
    double portfolioVar = 0.0;
    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++)
            portfolioVar += weights[i] * cov[i][j] * weights[j];

    std::cout << "\nPortfolio Variance:    " << portfolioVar << std::endl;
    std::cout << "Portfolio Volatility:  " << std::sqrt(portfolioVar) * 100 << "%" << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## std::string: Text Data

\`std::string\` is C++'s built-in string type (requires \`#include <string>\`).

| Operation | Code | Result |
|---|---|---|
| Length | \`s.length()\` or \`s.size()\` | Number of characters |
| Access char | \`s[0]\`, \`s.at(0)\` | First character |
| Append | \`s += "text"\` | Concatenate |
| Substring | \`s.substr(start, len)\` | Extract portion |
| Find | \`s.find("sub")\` | Position (or \`string::npos\`) |
| Compare | \`s == other\` | Boolean |

In trading systems, strings appear in: ticker symbols, currency codes, FIX protocol messages, log entries.`,
    },
    {
      type: 'code',
      title: 'std::string operations on trading data',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>

int main() {
    std::string ticker = "AAPL";
    std::string exchange = "NASDAQ";

    // Basic operations
    std::cout << "Ticker:   " << ticker            << std::endl;
    std::cout << "Length:   " << ticker.length()   << std::endl;
    std::cout << "First:    " << ticker[0]         << std::endl;
    std::cout << "Upper:    " << (ticker == "AAPL" ? "YES" : "NO") << std::endl;

    // Concatenation — build a trading symbol
    std::string symbol = ticker + ":" + exchange;
    std::cout << "Symbol:   " << symbol << std::endl;

    // Substring — extract exchange prefix from "NASDAQ:AAPL"
    std::string full = "NASDAQ:AAPL";
    size_t colon = full.find(':');
    std::string exch2  = full.substr(0, colon);        // "NASDAQ"
    std::string tick2  = full.substr(colon + 1);       // "AAPL"
    std::cout << "Exchange: " << exch2 << std::endl;
    std::cout << "Ticker:   " << tick2 << std::endl;

    // Checking if substring exists (useful for parsing FIX messages)
    std::string fixMsg = "35=D|49=CLIENT1|55=AAPL|54=1|38=500";
    if (fixMsg.find("54=1") != std::string::npos) {
        std::cout << "BUY order detected in FIX message" << std::endl;
    }

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Pointers: The Most Important C++ Concept

A **pointer** is a variable that stores a **memory address** — it "points to" where another variable lives.

\`\`\`cpp
int  value   = 42;      // an integer
int* ptr     = &value;  // ptr holds the ADDRESS of value
                         // & means "address of"
int  deref   = *ptr;    // *ptr "dereferences" the pointer: reads the value AT that address
\`\`\`

**The three operators:**
- \`&variable\` — get the address of a variable
- \`*pointer\` — read (or write) the value at the address
- \`pointer\` — the address itself (a number)

Pointers exist because:
1. You want a function to **modify** the caller's variable (pass-by-pointer)
2. You need to allocate memory dynamically (heap allocation)
3. You want to work with arrays efficiently`,
    },
    {
      type: 'callout',
      variant: 'warning',
      title: 'Null pointers',
      content: 'A pointer that doesn\'t point to anything valid should be set to `nullptr` (C++11). Dereferencing a null or dangling pointer causes a **segmentation fault** (crash). Always initialise pointers: `int* p = nullptr;` and check before use: `if (p != nullptr)`.',
    },
    {
      type: 'code',
      title: 'Pointers in practice',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>

// Pointer parameter: function can MODIFY the caller's variable
void applyFee(double* price, double feePercent) {
    *price = *price * (1.0 + feePercent / 100.0);
}

// Swap two values — classic pointer use case
void swap(int* a, int* b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    // Basic pointer operations
    double stockPrice = 150.00;
    double* ptr       = &stockPrice;

    std::cout << "Value:    $" << stockPrice << std::endl;
    std::cout << "Address:   " << ptr        << std::endl;  // prints memory address
    std::cout << "Via ptr:  $" << *ptr       << std::endl;

    // Modify through pointer
    *ptr = 155.00;
    std::cout << "Modified: $" << stockPrice << std::endl;  // stockPrice changed!

    // Function modifying via pointer
    double price = 200.00;
    applyFee(&price, 0.5);   // 0.5% fee
    std::cout << "After fee: $" << price << std::endl;

    // Pointer arithmetic — arrays and pointers are deeply related
    int arr[] = {10, 20, 30, 40, 50};
    int* p    = arr;          // pointer to first element
    std::cout << "arr[0] = " << *p       << std::endl;
    std::cout << "arr[1] = " << *(p + 1) << std::endl;  // move one int forward
    std::cout << "arr[2] = " << *(p + 2) << std::endl;

    return 0;
}`,
    },
    {
      type: 'callout',
      variant: 'info',
      title: 'Arrays and pointers',
      content: 'In C++, an array name **is** a pointer to its first element. `arr[i]` is exactly the same as `*(arr + i)`. This is why passing an array to a function just passes a pointer — no copying happens. Understanding this connection is essential for writing fast financial code.',
    },
    {
      type: 'fill_in_blank',
      title: 'Reverse an array in-place',
      instruction: 'Write a loop that reverses the prices array in-place using index-based swapping.',
      codeBefore: `#include <iostream>

int main() {
    double prices[] = {100.0, 102.0, 98.0, 105.0, 103.0};
    int n = 5;`,
      codeAfter: `    for (int i = 0; i < n; i++)
        printf("%.1f ", prices[i]);
    printf("\\n");
    return 0;
}`,
      placeholder: `    for (int i = 0; i < n / 2; i++) {
        double temp    = prices[i];
        prices[i]      = prices[...];
        prices[...]    = temp;
    }`,
      solution: `    for (int i = 0; i < n / 2; i++) {
        double temp        = prices[i];
        prices[i]          = prices[n - 1 - i];
        prices[n - 1 - i]  = temp;
    }`,
      expectedOutput: '103.0 105.0 98.0 102.0 100.0',
    },
    {
      type: 'trace',
      title: 'Trace pointer operations',
      code: `#include <iostream>

int main() {
    int a = 10;
    int b = 20;
    int* p = &a;

    *p = 30;      // change a through pointer
    p  = &b;      // redirect pointer to b
    *p = 40;      // change b through pointer

    std::cout << a << std::endl;
    std::cout << b << std::endl;
    return 0;
}`,
      answer: `30\n40`,
      hint: 'After `*p = 30`, a becomes 30. After `p = &b` then `*p = 40`, b becomes 40.',
    },
    {
      type: 'quiz',
      question: 'What does `*ptr` do when `ptr` is a pointer?',
      options: [
        'Multiplies ptr by something',
        'Dereferences ptr — accesses the value stored at the memory address ptr holds',
        'Declares ptr as a pointer',
        'Returns the memory address of ptr',
      ],
      answer: 1,
      explanation: '`*` in front of a pointer (not in a declaration) is the dereference operator. It follows the address and gives you the value stored there. `&` gives you an address; `*` follows an address to get the value.',
    },
    {
      type: 'quiz',
      question: 'What is the valid index range for `double arr[6]`?',
      options: ['1 to 6', '0 to 5', '0 to 6', '1 to 5'],
      answer: 1,
      explanation: 'Arrays in C++ are 0-indexed. A 6-element array has valid indices 0, 1, 2, 3, 4, 5. Accessing arr[6] is out of bounds — undefined behavior that can corrupt memory or crash.',
    },
    {
      type: 'quiz',
      question: 'In C++, what is the relationship between an array name and a pointer?',
      options: [
        'They are completely different concepts',
        'The array name is a pointer to the first element — arr[i] == *(arr + i)',
        'Arrays are stored on the heap while pointers are on the stack',
        'A pointer can only point to single values, not arrays',
      ],
      answer: 1,
      explanation: 'In C++, an array name decays to a pointer to its first element. `arr[i]` is syntactic sugar for `*(arr + i)`. This is why you can pass an array to a function as `void f(double* arr, int n)` — no copy is made.',
    },
  ],
}

export default lesson
