import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-8',
  slug: 'final-project',
  title: 'Final Project',
  subtitle: 'Build a Portfolio Risk Management System',
  estimatedMinutes: 180,
  sections: [
    {
      type: 'text',
      content: `## Project: Portfolio Risk Management System

This is the capstone project. You will build a **complete Portfolio Risk Management System** — the kind that every investment bank and hedge fund runs daily.

This project exercises every concept from the course:
- OOP (class hierarchies, polymorphism)
- STL (vectors, maps, algorithms)
- Numerical methods (Black-Scholes, Monte Carlo)
- Performance (pre-allocation, smart pointers)
- File I/O (report generation)

---

## Portfolio to Work With

\`\`\`
Position 1: Long 1,000 shares of AAPL @ $150   (current: $155)
Position 2: Short 10 AAPL Call options, Strike=$160, T=0.5yr, Vol=25%
Position 3: Long  5 AAPL Put  options, Strike=$145, T=0.5yr, Vol=27%
Position 4: Long $100,000 face value 5-year bond, coupon=4%, YTM=4.5%
\`\`\`

---

## Requirements (100 points)

### Part 1 — Instrument Hierarchy (25 pts)

Implement an abstract \`Instrument\` base class with pure virtual methods:
- \`virtual double price() const = 0\`
- \`virtual double deltaExposure() const = 0\` — returns delta × notional
- \`virtual std::string describe() const = 0\`

Derive: \`Stock\`, \`EuropeanOption\` (call + put), \`Bond\`.

\`EuropeanOption\` must use your Black-Scholes implementation from Lesson 5.

---

### Part 2 — Portfolio Management (20 pts)

Create a \`Portfolio\` class holding:
\`\`\`cpp
struct Position {
    std::unique_ptr<Instrument> instrument;
    double quantity;       // negative = short
    double purchasePrice;
};
std::vector<Position> positions;
\`\`\`

Methods to implement:
- \`addPosition()\`
- \`totalMarketValue()\`
- \`totalPnL()\` — (current value − purchase value)
- \`portfolioDelta()\` — sum of (quantity × delta) across all positions

---

### Part 3 — Options Pricing Engine (25 pts)

- Price all options using Black-Scholes
- Compute all 5 Greeks for each option
- Report **portfolio-level Greeks**:
  - Portfolio Delta = Σ (quantity × Δ)
  - Portfolio Gamma = Σ (quantity × Γ)
  - Portfolio Vega  = Σ (quantity × ν)
  - Portfolio Theta = Σ (quantity × θ) per day
- Implement \`hedgeSuggestion()\`: prints how many shares to buy/sell to be delta-neutral

---

### Part 4 — Monte Carlo VaR (20 pts)

Run 50,000 Monte Carlo simulations of the portfolio over a **10-day horizon**:
- Simulate AAPL price paths using GBM
- Re-price options at each simulated final price
- Compute bond value change (assume parallel yield shift)
- Output VaR at 95% and 99% confidence

---

### Part 5 — Risk Report (10 pts)

Write a formatted \`.txt\` report file containing:
- Portfolio summary table (instrument, qty, market value, PnL)
- Greeks summary
- VaR results
- Delta-hedging recommendation

---

## Expected Output (sample)

\`\`\`
===== PORTFOLIO RISK REPORT =====
Date: 2026-04-21

POSITIONS:
  AAPL Stock       1000 shares  @ $155.00  MV=$155,000  PnL=+$5,000
  AAPL Call -K160    -10 contr  @ $  2.31  MV= -$2,310  PnL= -$310
  AAPL Put  +K145      5 contr  @ $  3.85  MV= +$1,925  PnL= +$125

Total Market Value:  $163,245
Total PnL:          +$5,123  (+3.24%)

OPTIONS GREEKS:
  Portfolio Delta:  +752.3  → SELL 752 shares to be delta-neutral
  Portfolio Gamma:   +4.82
  Portfolio Vega:   -$312.50 / 1% vol
  Portfolio Theta:  -$45.20 / day

VALUE AT RISK (10-day, 50,000 simulations):
  VaR 95%:  $4,230  (won't lose more 95% of the time)
  VaR 99%:  $6,810  (won't lose more 99% of the time)
\`\`\`

---

## Bonus Challenges

- **Bonus A (+15 pts):** Add a backtesting engine — replay 30 days of simulated price history and track daily PnL.
- **Bonus B (+15 pts):** Parallelize the Monte Carlo engine using \`std::thread\`. Measure and report the speedup.
- **Bonus C (+20 pts):** Integrate the order book from Lesson 7. "Execute" your delta hedge through the book.

---

## How to Evaluate Your Own Work

✅ Does your Black-Scholes match an online calculator (within 0.01)?
✅ Does **put-call parity** hold: \`C - P = S - K·e^(-rT)\`?
✅ Does your Monte Carlo call price converge to Black-Scholes as N increases?
✅ Is the portfolio delta the correct sum of all positions' deltas?
✅ Does your report file open and format correctly?

If yes to all → you are ready for a **junior quant developer** interview.`,
    },
    {
      type: 'code',
      title: 'Starter Template (fill in the blanks)',
      language: 'cpp',
      runnable: false,
      code: `#include <iostream>
#include <memory>
#include <vector>
#include <string>
#include <cmath>
#include <random>
#include <algorithm>
#include <numeric>
#include <fstream>

// ── PART 1: Instrument hierarchy ──────────────────────────────────────────────

class Instrument {
public:
    virtual double      price()         const = 0;
    virtual double      deltaExposure() const = 0;
    virtual std::string describe()      const = 0;
    virtual ~Instrument() {}
};

class Stock : public Instrument {
    double stockPrice;
public:
    explicit Stock(double p) : stockPrice(p) {}
    double price()         const override { return stockPrice; }
    double deltaExposure() const override { return 1.0; }  // delta = 1 for stock
    std::string describe() const override { return "Stock @ $" + std::to_string(stockPrice); }
};

// TODO: implement EuropeanOption using Black-Scholes
// class EuropeanOption : public Instrument { ... };

// TODO: implement Bond
// class Bond : public Instrument { ... };

// ── PART 2: Portfolio ─────────────────────────────────────────────────────────

struct Position {
    std::unique_ptr<Instrument> instrument;
    double quantity;
    double purchasePrice;
    std::string name;
};

class Portfolio {
    std::vector<Position> positions;
public:
    void addPosition(std::string name, std::unique_ptr<Instrument> inst,
                     double qty, double purchasePrice) {
        positions.push_back({std::move(inst), qty, purchasePrice, name});
    }

    double totalMarketValue() const {
        double total = 0;
        for (const auto& p : positions)
            total += p.instrument->price() * p.quantity;
        return total;
    }

    // TODO: implement totalPnL(), portfolioDelta(), hedgeSuggestion()
    // TODO: implement printReport()
};

// ── PART 3: Monte Carlo VaR ───────────────────────────────────────────────────

// TODO: implement simulatePortfolioVaR()

int main() {
    Portfolio portfolio;

    // Add your positions here
    portfolio.addPosition("AAPL Stock", std::make_unique<Stock>(155.0), 1000, 150.0);
    // TODO: add options and bonds

    std::cout << "Total Market Value: $" << portfolio.totalMarketValue() << std::endl;
    // TODO: print full report

    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'What does "delta-neutral hedging" mean?',
      options: [
        'Holding equal amounts of stocks and bonds',
        'Adjusting the portfolio so the net delta ≈ 0 — the P&L won\'t change when the stock moves slightly',
        'Selling all options to reduce risk',
        'Investing only in risk-free assets',
      ],
      answer: 1,
      explanation:
        'A delta-neutral portfolio has Σ(quantity × Δ) ≈ 0. If you hold options with a net delta of +752, you short 752 shares to cancel it out. Now a $1 move in AAPL barely affects your portfolio value. This is how options market makers hedge their books daily.',
    },
  ],
}

export default lesson
