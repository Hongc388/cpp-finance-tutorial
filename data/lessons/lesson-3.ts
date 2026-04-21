import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-3',
  slug: 'oop-financial-instruments',
  title: 'Object-Oriented Programming',
  subtitle: 'Model stocks, bonds, and options as C++ classes',
  estimatedMinutes: 45,
  sections: [
    {
      type: 'text',
      content: `## Why OOP for Finance?

The real world has many types of financial instruments — stocks, bonds, options, futures. They share some behaviour (all have a price) but differ in details (bonds pay coupons, options have strike prices).

**Object-Oriented Programming** lets you model this hierarchy naturally:
- A **class** is a blueprint (like "Stock")
- An **object** is an instance (like "AAPL at $150")
- **Inheritance** lets derived types share code from a base type
- **Polymorphism** lets you treat different instruments through a common interface

This matters in finance because you often need to loop over a portfolio of *mixed* instruments and call \`price()\` on each — without knowing or caring which specific type it is.`,
    },
    {
      type: 'code',
      title: 'Lesson 3.1 — Modeling a Stock with a Class',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>
#include <iomanip>

class Stock {
private:
    std::string ticker;
    std::string companyName;
    double currentPrice;
    double openPrice;
    long long sharesOutstanding;

public:
    Stock(std::string t, std::string name, double price, long long shares)
        : ticker(t), companyName(name), currentPrice(price),
          openPrice(price), sharesOutstanding(shares) {}

    std::string getTicker() const { return ticker; }
    double getPrice()       const { return currentPrice; }

    double marketCap()      const { return currentPrice * sharesOutstanding; }
    double dayChange()      const { return currentPrice - openPrice; }
    double dayChangePct()   const { return (dayChange() / openPrice) * 100.0; }

    void updatePrice(double newPrice) { currentPrice = newPrice; }

    void printInfo() const {
        std::cout << std::fixed << std::setprecision(2);
        std::cout << "=== " << ticker << " - " << companyName << " ===" << std::endl;
        std::cout << "  Price:      $" << currentPrice << std::endl;
        std::cout << "  Day Change: $" << dayChange()
                  << " (" << dayChangePct() << "%)" << std::endl;
        std::cout << "  Market Cap: $" << marketCap() / 1e9 << "B" << std::endl;
    }
};

int main() {
    Stock apple("AAPL", "Apple Inc.", 150.00, 15'550'000'000LL);
    Stock nvidia("NVDA", "NVIDIA Corp.", 800.00, 2'460'000'000LL);

    apple.printInfo();
    nvidia.printInfo();

    // Simulate a price move
    apple.updatePrice(153.45);
    std::cout << "\\nAfter Apple earnings beat:" << std::endl;
    apple.printInfo();

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Inheritance: A Hierarchy of Instruments

In finance there's a natural **hierarchy**: everything is an \`Instrument\`, but a \`Bond\` and an \`Equity\` work differently.

**Key C++ concepts used:**
- \`virtual\` — allows derived classes to override behaviour
- \`= 0\` (pure virtual) — forces all derived classes to implement it
- \`override\` — explicitly marks that you're overriding a base method
- \`virtual ~Instrument()\` — always add a virtual destructor to base classes

**Bond pricing formula:**
\`Price = Σ [Coupon / (1+YTM)^t] + Face / (1+YTM)^T\`
Sum of present values of all future coupon payments plus the face value at maturity.

**Gordon Growth Model for equities:**
\`P = D₁ / (r - g)\`
where D₁ = next dividend, r = discount rate, g = dividend growth rate.`,
    },
    {
      type: 'code',
      title: 'Lesson 3.2 — Inheritance: Bond and Equity',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <string>
#include <cmath>
#include <iomanip>

// Abstract base class
class Instrument {
protected:
    std::string name;
    double notionalValue;

public:
    Instrument(std::string n, double notional)
        : name(n), notionalValue(notional) {}

    virtual double price() const = 0;  // pure virtual: must be implemented

    virtual void describe() const {
        std::cout << "Instrument: " << name
                  << "  |  Notional: $" << notionalValue << std::endl;
    }

    virtual ~Instrument() {}
};

class Bond : public Instrument {
private:
    double couponRate;
    double yieldToMaturity;
    int    yearsToMaturity;

public:
    Bond(std::string n, double face, double coupon, double ytm, int years)
        : Instrument(n, face), couponRate(coupon),
          yieldToMaturity(ytm), yearsToMaturity(years) {}

    double price() const override {
        double coupon = notionalValue * couponRate;
        double p = 0.0;
        for (int t = 1; t <= yearsToMaturity; t++)
            p += coupon / std::pow(1.0 + yieldToMaturity, t);
        p += notionalValue / std::pow(1.0 + yieldToMaturity, yearsToMaturity);
        return p;
    }

    void describe() const override {
        std::cout << std::fixed << std::setprecision(2);
        std::cout << "[BOND] " << name
                  << "  coupon=" << couponRate * 100 << "%"
                  << "  YTM=" << yieldToMaturity * 100 << "%"
                  << "  maturity=" << yearsToMaturity << "yr"
                  << "  price=$" << price() << std::endl;
    }
};

class Equity : public Instrument {
private:
    double marketPrice;
    double dividend;
    double growthRate;
    double discountRate;

public:
    Equity(std::string n, double mp, double d, double g, double r)
        : Instrument(n, mp), marketPrice(mp),
          dividend(d), growthRate(g), discountRate(r) {}

    // Gordon Growth Model
    double price() const override {
        if (discountRate <= growthRate) return marketPrice;
        double d1 = dividend * (1.0 + growthRate);
        return d1 / (discountRate - growthRate);
    }

    void describe() const override {
        std::cout << std::fixed << std::setprecision(2);
        std::cout << "[EQUITY] " << name
                  << "  market=$" << marketPrice
                  << "  DDM fair value=$" << price() << std::endl;
    }
};

int main() {
    // Polymorphism: treat different instruments through a shared pointer
    Instrument* portfolio[2];
    portfolio[0] = new Bond("US Treasury 10Y", 1000.0, 0.04, 0.035, 10);
    portfolio[1] = new Equity("AAPL", 150.0, 0.96, 0.06, 0.09);

    std::cout << "=== PORTFOLIO VALUATION ===" << std::endl;
    for (int i = 0; i < 2; i++) {
        portfolio[i]->describe();
    }

    // Always delete heap-allocated objects
    delete portfolio[0];
    delete portfolio[1];

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Templates: Generic Programming

Templates let you write code that works with any type. For example, a statistics calculator that works on any numeric collection.

**Why this matters in finance:** You might compute volatility for daily returns (doubles), weekly returns (doubles), or even integer tick counts — templates handle all of these with one implementation.`,
    },
    {
      type: 'code',
      title: 'Lesson 3.3 — Templates for Financial Statistics',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
#include <iomanip>

template<typename T>
class FinancialStats {
public:
    static double mean(const std::vector<T>& data) {
        double sum = std::accumulate(data.begin(), data.end(), 0.0);
        return sum / data.size();
    }

    static double variance(const std::vector<T>& data) {
        double avg = mean(data);
        double sumSq = 0.0;
        for (const T& v : data) sumSq += (v - avg) * (v - avg);
        return sumSq / (data.size() - 1);  // sample variance
    }

    static double stddev(const std::vector<T>& data) {
        return std::sqrt(variance(data));
    }

    static double maxDrawdown(const std::vector<T>& prices) {
        double maxDD = 0.0, peak = prices[0];
        for (const T& p : prices) {
            if (p > peak) peak = p;
            double dd = (peak - p) / peak;
            if (dd > maxDD) maxDD = dd;
        }
        return maxDD * 100.0;
    }
};

int main() {
    // Monthly returns (%)
    std::vector<double> returns = {2.1, -1.3, 3.5, -0.8, 1.9, 4.2, -2.1, 1.0};

    double avg  = FinancialStats<double>::mean(returns);
    double vol  = FinancialStats<double>::stddev(returns);
    double rfr  = 0.4;  // monthly risk-free rate
    double sharpe = (avg - rfr) / vol;

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "=== RETURN STATISTICS ===" << std::endl;
    std::cout << "Mean monthly return:  " << avg    << "%" << std::endl;
    std::cout << "Volatility (std dev): " << vol    << "%" << std::endl;
    std::cout << "Sharpe Ratio:         " << sharpe
              << (sharpe > 1.0 ? "  (Good!)" : "  (Needs improvement)") << std::endl;

    std::vector<double> prices = {100, 102, 105, 103, 108, 106, 104, 110, 107};
    std::cout << "Max Drawdown:         "
              << FinancialStats<double>::maxDrawdown(prices) << "%" << std::endl;

    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'What does "polymorphism" allow you to do in C++?',
      options: [
        'Write code that runs faster',
        'Call a method on a base class pointer that executes the derived class\'s version',
        'Use multiple inheritance simultaneously',
        'Allocate memory on the stack instead of the heap',
      ],
      answer: 1,
      explanation:
        'Polymorphism means you can have an Instrument* pointer and call price() on it — the correct version (Bond::price or Equity::price) runs automatically based on the actual object type. This lets you loop over a mixed portfolio and price everything without giant if/else chains.',
    },
    {
      type: 'quiz',
      question: 'A bond has a face value of $1,000, pays a 5% annual coupon, and matures in 1 year. If the YTM is 4%, what is its price?',
      options: [
        'Exactly $1,000',
        'Above $1,000 (premium) because coupon > YTM',
        'Below $1,000 (discount) because coupon < YTM',
        'Exactly $1,050',
      ],
      answer: 1,
      explanation:
        'When the coupon rate (5%) > yield to maturity (4%), the bond trades at a premium (above face value). The price = 50/1.04 + 1000/1.04 ≈ $1,009.62. Investors pay more because the bond pays more than the market rate.',
    },
  ],
}

export default lesson
