import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-2',
  slug: 'cpp-fundamentals',
  title: 'C++ Fundamentals',
  subtitle: 'Variables, control flow, and functions — through a finance lens',
  estimatedMinutes: 35,
  sections: [
    {
      type: 'text',
      content: `## Variables and Data Types

In finance you constantly work with prices, quantities, dates, and flags. C++ has distinct types for each:

| Type | Use In Finance | Example |
|---|---|---|
| \`double\` | Prices, rates, returns | \`double price = 150.75;\` |
| \`int\` | Share quantities, counts | \`int shares = 500;\` |
| \`bool\` | Buy/sell flags | \`bool isBuy = true;\` |
| \`std::string\` | Ticker symbols, names | \`std::string ticker = "AAPL";\` |
| \`long long\` | Large integers (market cap) | \`long long outstanding = 15'000'000'000LL;\` |

> **Note:** C++14 allows apostrophes as digit separators: \`1'000'000\` reads more clearly than \`1000000\`.`,
    },
    {
      type: 'code',
      title: 'Variables in a Trading Context',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>
#include <iomanip>

int main() {
    // Prices and values
    double stockPrice    = 150.75;
    double portfolioVal  = 1'000'000.00;

    // Quantities
    int sharesBought = 500;

    // Flags
    bool isBuyOrder   = true;
    bool isMarketOpen = false;

    // Text
    std::string ticker = "AAPL";
    char side = 'B';  // 'B' = Buy, 'S' = Sell

    double tradeValue = stockPrice * sharesBought;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Ticker:      " << ticker     << std::endl;
    std::cout << "Side:        " << side       << std::endl;
    std::cout << "Shares:      " << sharesBought << std::endl;
    std::cout << "Price:       $" << stockPrice  << std::endl;
    std::cout << "Trade Value: $" << tradeValue  << std::endl;
    std::cout << "Market Open: " << (isMarketOpen ? "Yes" : "No") << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Control Flow: Making Trading Decisions

The \`if/else\` statement is the foundation of any trading signal logic. When a price crosses a threshold, you buy or sell.

A **Moving Average** smooths out price data. If the current price crosses above the moving average, it may signal a buying opportunity.`,
    },
    {
      type: 'code',
      title: 'Trading Signal Logic with if/else and for loops',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <iomanip>

int main() {
    double currentPrice  = 148.50;
    double buyThreshold  = 150.00;  // buy if price drops below this
    double sellThreshold = 160.00;  // sell if price rises above this
    int    sharesOwned   = 100;

    if (currentPrice < buyThreshold) {
        sharesOwned += 100;
        std::cout << "BUY signal at $" << currentPrice << std::endl;
    } else if (currentPrice > sellThreshold) {
        sharesOwned -= 100;
        std::cout << "SELL signal at $" << currentPrice << std::endl;
    } else {
        std::cout << "HOLD. Price in neutral zone ($"
                  << buyThreshold << " - $" << sellThreshold << ")" << std::endl;
    }

    // Calculate a 5-day Simple Moving Average
    double prices[5] = {148.0, 149.5, 150.2, 151.0, 152.3};
    double sum = 0.0;

    for (int i = 0; i < 5; i++) {
        sum += prices[i];
    }
    double sma = sum / 5;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "5-Day SMA:   $" << sma << std::endl;
    std::cout << "Current:     $" << currentPrice << std::endl;
    std::cout << "Signal:      " << (currentPrice > sma ? "ABOVE SMA (bullish)" : "BELOW SMA (bearish)") << std::endl;

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Functions: Reusable Financial Formulas

Functions let you write a formula once and reuse it. In financial systems you might call the same pricing formula thousands of times per second — functions are essential.

**Three core finance formulas to know:**
- **Simple Interest:** \`I = P × r × t\`
- **Compound Interest:** \`A = P × (1 + r/n)^(n×t)\`
- **Present Value:** \`PV = FV / (1 + r)^t\` — "What is a future payment worth today?"`,
    },
    {
      type: 'code',
      title: 'Financial Formulas as Functions',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

double simpleInterest(double principal, double rate, double years) {
    return principal * rate * years;
}

// n = compounding periods per year (12=monthly, 365=daily)
double compoundInterest(double principal, double rate, int n, double years) {
    return principal * std::pow(1.0 + rate / n, n * years);
}

// "What is this future cash flow worth today?"
double presentValue(double futureValue, double discountRate, double years) {
    return futureValue / std::pow(1.0 + discountRate, years);
}

int main() {
    double principal = 10000.0;  // $10,000 investment
    double rate      = 0.05;     // 5% annual interest
    double years     = 3.0;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "=== INVESTMENT CALCULATOR ===" << std::endl;
    std::cout << "Principal: $" << principal << std::endl;
    std::cout << "Rate:       " << rate * 100 << "% per year" << std::endl;
    std::cout << "Period:     " << years << " years" << std::endl;
    std::cout << std::endl;

    std::cout << "Simple Interest earned:        $"
              << simpleInterest(principal, rate, years) << std::endl;

    double compounded = compoundInterest(principal, rate, 12, years);
    std::cout << "Total with monthly compounding: $" << compounded << std::endl;
    std::cout << "  (extra vs simple: $"
              << compounded - principal - simpleInterest(principal, rate, years)
              << ")" << std::endl;

    // What is $12,000 received in 3 years worth TODAY at 5% discount?
    double pv = presentValue(12000.0, rate, years);
    std::cout << std::endl;
    std::cout << "PV of $12,000 in 3 yrs @ 5%:  $" << pv << std::endl;
    std::cout << "(You'd pay at most $" << pv << " today for that future payment)" << std::endl;

    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'A bond will pay you $1,000 in 2 years. The discount rate is 5%. What is the present value?',
      options: [
        '$1,000 — future value is the same as present value',
        'About $907 — you discount the future payment back to today',
        '$1,050 — you add interest to the future payment',
        '$950 — you subtract one year of interest',
      ],
      answer: 1,
      explanation:
        'PV = 1000 / (1.05)^2 = 1000 / 1.1025 ≈ $907.03. Present value discounts a future payment to what it\'s worth today. A dollar today is worth more than a dollar in the future because you could invest it.',
    },
    {
      type: 'quiz',
      question: 'What is a Simple Moving Average (SMA) used for in trading?',
      options: [
        'To calculate compound interest',
        'To smooth out price data and identify trends',
        'To count total shares outstanding',
        'To measure a company\'s revenue',
      ],
      answer: 1,
      explanation:
        'A Simple Moving Average takes the average of the last N prices, smoothing out day-to-day noise. Traders use it to spot trends — when price crosses above the SMA, it may signal bullish momentum.',
    },
  ],
}

export default lesson
