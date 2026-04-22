import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-8',
  slug: 'final-project',
  title: 'Final Project',
  subtitle: 'Build a Portfolio Risk Management System — step by step',
  estimatedMinutes: 180,
  sections: [
    // ── SECTION 1: PROJECT OVERVIEW ─────────────────────────────────────────────
    {
      type: 'text',
      content: `## Project: Portfolio Risk Management System

This is the capstone project. You will build a **complete Portfolio Risk Management System** — the kind that every investment bank and hedge fund runs daily.

This lesson guides you through each component step by step. By the end, your system will:
- Price stocks, options (Black-Scholes), and bonds polymorphically
- Compute portfolio-level Greeks (delta, gamma, vega, theta)
- Run Monte Carlo Value-at-Risk simulations
- Generate a formatted risk report

---

## Portfolio to Work With

\`\`\`
Position 1: Long  1,000 shares of AAPL @ $150   (current: $155)
Position 2: Short    10 AAPL Call options, Strike=$160, T=0.5yr, Vol=25%
Position 3: Long      5 AAPL Put  options, Strike=$145, T=0.5yr, Vol=27%
Position 4: Long $100,000 face value 5-year bond, coupon=4%, YTM=4.5%
\`\`\`

---

## Requirements (100 points)

| Part | Topic | Points |
|---|---|---|
| 1 | Instrument hierarchy (abstract base + Stock, Option, Bond) | 25 |
| 2 | Portfolio class (market value, PnL, delta) | 20 |
| 3 | Options pricing engine (Black-Scholes + all 5 Greeks) | 25 |
| 4 | Monte Carlo VaR (50,000 paths, 10-day horizon) | 20 |
| 5 | Risk report (formatted output file) | 10 |

---

## Bonus Challenges

- **Bonus A (+15 pts):** Add a backtesting engine — replay 30 days of simulated price history and track daily PnL.
- **Bonus B (+15 pts):** Parallelize the Monte Carlo engine using \`std::thread\`. Measure and report the speedup.
- **Bonus C (+20 pts):** Integrate the order book from Lesson 7. "Execute" your delta hedge through the book.`,
    },

    // ── SECTION 2: PART 1 — ABSTRACT BASE CLASS ─────────────────────────────────
    {
      type: 'text',
      content: `## Part 1: The Instrument Hierarchy

The foundation of the system is an **abstract base class** \`Instrument\` with three pure virtual methods:

\`\`\`cpp
class Instrument {
public:
    virtual double      price()         const = 0;  // current market price
    virtual double      deltaExposure() const = 0;  // Δ × notional (sensitivity to $1 stock move)
    virtual std::string describe()      const = 0;  // human-readable label
    virtual ~Instrument() = default;                // must be virtual!
};
\`\`\`

The \`= 0\` syntax makes each method **pure virtual** — the compiler refuses to instantiate \`Instrument\` directly, forcing every concrete class to implement all three methods.

**Why this design?**

Your \`Portfolio\` stores \`std::vector<std::unique_ptr<Instrument>>\`. It can hold any mix of stocks, options, and bonds, and call \`price()\` on each without knowing the concrete type. This is **runtime polymorphism** — the cornerstone of every financial pricing library.

**Stock** — the simplest concrete instrument:
- \`price()\` → current spot price
- \`deltaExposure()\` → 1.0 (a $1 move in the stock = $1 change in a long share value)`,
    },

    // ── SECTION 3: STOCK CLASS DEMO (RUNNABLE) ──────────────────────────────────
    {
      type: 'code',
      title: 'Instrument hierarchy — Stock implementation + polymorphism',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <memory>
#include <vector>
#include <string>
#include <iomanip>

class Instrument {
public:
    virtual double      price()         const = 0;
    virtual double      deltaExposure() const = 0;
    virtual std::string describe()      const = 0;
    virtual ~Instrument() = default;
};

class Stock : public Instrument {
    std::string ticker_;
    double      price_;
public:
    Stock(std::string t, double p) : ticker_(t), price_(p) {}
    double      price()         const override { return price_;  }
    double      deltaExposure() const override { return 1.0;     }
    std::string describe()      const override { return ticker_; }
};

int main() {
    // Store instruments polymorphically — the vector doesn't know concrete types
    std::vector<std::unique_ptr<Instrument>> instruments;
    instruments.push_back(std::make_unique<Stock>("AAPL",  155.00));
    instruments.push_back(std::make_unique<Stock>("MSFT",  380.00));
    instruments.push_back(std::make_unique<Stock>("GOOGL", 2750.00));

    std::cout << std::fixed << std::setprecision(2);
    std::cout << std::left;
    std::cout << "Ticker        Price        Delta" << std::endl;
    std::cout << "--------      ---------    -----" << std::endl;

    for (const auto& inst : instruments) {
        std::cout << std::setw(14) << inst->describe()
                  << "$" << std::setw(12) << inst->price()
                  << inst->deltaExposure() << std::endl;
    }
    return 0;
}`,
    },

    // ── SECTION 4: CALLOUT — PURE VIRTUAL + VIRTUAL DESTRUCTOR ──────────────────
    {
      type: 'callout',
      variant: 'tip',
      title: 'Always declare a virtual destructor on abstract base classes',
      content: 'Without `virtual ~Instrument()`, deleting a derived object through a base pointer causes **undefined behavior** — the derived destructor never runs, leaking all of its resources. Every abstract base class must have a virtual destructor. `= default` declares it with zero overhead. This is enforced by virtually every C++ style guide in use at financial firms.',
    },

    // ── SECTION 5: FILL-IN-BLANK — BOND CLASS ───────────────────────────────────
    {
      type: 'fill_in_blank',
      title: 'Implement the Bond class',
      instruction: 'A Bond has no equity delta (it carries interest rate risk, not stock price risk). Implement `price()` using the standard present-value formula and return `0.0` for `deltaExposure()`. The PV formula: `PV = face × couponRate × annuity + face × discount` where `discount = pow(1+ytm, -years)` and `annuity = (1 − discount) / ytm`.',
      codeBefore: `#include <iostream>
#include <cmath>
#include <string>
#include <iomanip>

class Instrument {
public:
    virtual double      price()         const = 0;
    virtual double      deltaExposure() const = 0;
    virtual std::string describe()      const = 0;
    virtual ~Instrument() = default;
};

class Bond : public Instrument {
    double face_, couponRate_, ytm_;
    int    years_;
public:
    Bond(double face, double couponRate, double ytm, int years)
        : face_(face), couponRate_(couponRate), ytm_(ytm), years_(years) {}`,
      placeholder: `    double price() const override {
        double discount = std::pow(1.0 + ytm_, -years_);
        double annuity  = /* (1.0 - discount) / ytm_ */ ...;
        double coupon   = face_ * /* couponRate_ */ ...;
        return coupon * annuity + face_ * /* discount */ ...;
    }
    double deltaExposure() const override { return /* 0.0 — no equity delta */ ...; }
    std::string describe()      const override { return "Bond"; }`,
      solution: `    double price() const override {
        double discount = std::pow(1.0 + ytm_, -years_);
        double annuity  = (1.0 - discount) / ytm_;
        double coupon   = face_ * couponRate_;
        return coupon * annuity + face_ * discount;
    }
    double deltaExposure() const override { return 0.0; }
    std::string describe()      const override { return "Bond"; }`,
      codeAfter: `};

int main() {
    // $100,000 face value bond: 4% coupon, 4.5% YTM, 5 years
    Bond bond(100000.0, 0.04, 0.045, 5);
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Bond price:  $" << bond.price()         << std::endl;
    std::cout << "Bond delta:   " << bond.deltaExposure() << std::endl;
    return 0;
}`,
      expectedOutput: 'Bond price: $97',
    },

    // ── SECTION 6: PART 2 — EUROPEAN OPTION (TEXT) ──────────────────────────────
    {
      type: 'text',
      content: `## Part 2: European Option — Black-Scholes Pricing

A European option is priced using the **Black-Scholes formula** from Lesson 5:

\`\`\`
Call = S·N(d₁) − K·e^(−rT)·N(d₂)
Put  = K·e^(−rT)·N(−d₂) − S·N(−d₁)

d₁ = [ln(S/K) + (r + σ²/2)·T] / (σ·√T)
d₂ = d₁ − σ·√T
\`\`\`

Where N(x) is the cumulative standard normal CDF.

**Delta** — the most important Greek — measures how much the option price moves per $1 change in the stock:

| Instrument | Delta |
|---|---|
| Long stock  | +1.0 |
| Long call   | N(d₁) ∈ (0, +1) |
| Long put    | N(d₁) − 1 ∈ (−1, 0) |
| Short call  | −N(d₁) |
| Short put   | 1 − N(d₁) |

Portfolio delta = Σ (quantity × Δ). Delta-hedging means buying or selling shares to bring this sum to zero.`,
    },

    // ── SECTION 7: OPTION PRICING DEMO (RUNNABLE) ───────────────────────────────
    {
      type: 'code',
      title: 'Black-Scholes pricing + delta for the project portfolio',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

double norm_cdf(double x) {
    return 0.5 * std::erfc(-x / std::sqrt(2.0));
}

struct BSResult { double price, delta; };

BSResult bs_call(double S, double K, double r, double T, double vol) {
    double d1 = (std::log(S / K) + (r + 0.5 * vol * vol) * T) / (vol * std::sqrt(T));
    double d2 = d1 - vol * std::sqrt(T);
    return { S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d2), norm_cdf(d1) };
}

BSResult bs_put(double S, double K, double r, double T, double vol) {
    double d1 = (std::log(S / K) + (r + 0.5 * vol * vol) * T) / (vol * std::sqrt(T));
    double d2 = d1 - vol * std::sqrt(T);
    return { K * std::exp(-r * T) * norm_cdf(-d2) - S * norm_cdf(-d1), norm_cdf(d1) - 1.0 };
}

int main() {
    double S = 155.0, r = 0.05, T = 0.5;

    // Project portfolio options
    auto call = bs_call(S, 160.0, r, T, 0.25);   // short 10 calls, K=160
    auto put  = bs_put (S, 145.0, r, T, 0.27);   // long  5 puts,  K=145

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "AAPL S=$155, r=5%, T=0.5yr" << std::endl;
    std::cout << "Call K=160 vol=25%:  price=$" << call.price
              << "  delta=" << call.delta << std::endl;
    std::cout << "Put  K=145 vol=27%:  price=$" << put.price
              << "  delta=" << put.delta  << std::endl;

    // Put-call parity check: C - P = S - K*exp(-rT)
    auto c_atm = bs_call(S, S, r, T, 0.25);
    auto p_atm = bs_put (S, S, r, T, 0.25);
    std::cout << std::setprecision(6);
    std::cout << "Parity check (ATM): C-P=" << c_atm.price - p_atm.price
              << "  S-Ke^(-rT)=" << S - S * std::exp(-r * T) << std::endl;

    // Portfolio option delta (short 10 calls + long 5 puts)
    double optDelta = -10.0 * call.delta + 5.0 * put.delta;
    std::cout << std::setprecision(2);
    std::cout << "Option portfolio delta: " << optDelta << std::endl;
    return 0;
}`,
    },

    // ── SECTION 8: FILL-IN-BLANK — portfolioDelta ────────────────────────────────
    {
      type: 'fill_in_blank',
      title: 'Implement portfolioDelta()',
      instruction: 'The `Portfolio` class below already has `totalMarketValue()`. Add `portfolioDelta()` which sums `quantity × instrument->deltaExposure()` across all positions. Negative quantity represents a short position.',
      codeBefore: `#include <iostream>
#include <memory>
#include <vector>
#include <string>
#include <iomanip>

class Instrument {
public:
    virtual double      price()         const = 0;
    virtual double      deltaExposure() const = 0;
    virtual std::string describe()      const = 0;
    virtual ~Instrument() = default;
};

class Stock : public Instrument {
    std::string name_; double price_;
public:
    Stock(std::string n, double p) : name_(n), price_(p) {}
    double      price()         const override { return price_; }
    double      deltaExposure() const override { return 1.0;    }
    std::string describe()      const override { return name_;  }
};

class SimpleOption : public Instrument {
    double price_, delta_;
public:
    SimpleOption(double p, double d) : price_(p), delta_(d) {}
    double      price()         const override { return price_; }
    double      deltaExposure() const override { return delta_; }
    std::string describe()      const override { return "Option"; }
};

struct Position {
    std::unique_ptr<Instrument> instrument;
    double quantity;
    std::string name;
};

class Portfolio {
    std::vector<Position> positions;
public:
    void addPosition(std::string n, std::unique_ptr<Instrument> inst, double qty) {
        positions.push_back({std::move(inst), qty, n});
    }
    double totalMarketValue() const {
        double total = 0;
        for (const auto& p : positions)
            total += p.instrument->price() * p.quantity;
        return total;
    }`,
      placeholder: `    double portfolioDelta() const {
        double delta = 0;
        for (const auto& p : positions)
            delta += ...; // p.quantity * p.instrument->deltaExposure()
        return delta;
    }`,
      solution: `    double portfolioDelta() const {
        double delta = 0;
        for (const auto& p : positions)
            delta += p.quantity * p.instrument->deltaExposure();
        return delta;
    }`,
      codeAfter: `};

int main() {
    Portfolio portfolio;
    // 1000 long shares (delta = +1000)
    portfolio.addPosition("AAPL Stock",
        std::make_unique<Stock>("AAPL", 155.0), 1000.0);
    // short 10 calls with delta 0.52 each (contribution: -5.2)
    portfolio.addPosition("AAPL Call",
        std::make_unique<SimpleOption>(10.48, 0.52), -10.0);
    // long 5 puts with delta -0.37 each (contribution: -1.85)
    portfolio.addPosition("AAPL Put",
        std::make_unique<SimpleOption>(5.70, -0.37), 5.0);

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Market value:     $" << portfolio.totalMarketValue() << std::endl;
    std::cout << "Portfolio delta:   " << portfolio.portfolioDelta() << std::endl;
    return 0;
}`,
      expectedOutput: 'Portfolio delta:',
    },

    // ── SECTION 9: TRACE — totalMarketValue ─────────────────────────────────────
    {
      type: 'trace',
      title: 'Trace totalMarketValue() with long and short positions',
      code: `#include <iostream>

int main() {
    // (price, quantity) pairs — negative quantity = short
    double prices[]    = {  50.0,   10.0, 1000.0 };
    double quantities[] = { 100.0,  -5.0,    0.1 };

    double total = 0;
    for (int i = 0; i < 3; i++)
        total += prices[i] * quantities[i];

    std::cout << total << std::endl;
    return 0;
}`,
      answer: `5050`,
      hint: '100×50 = 5000. Short 5×$10 = −50. 0.1×$1000 = +100. Sum = 5050. Negative quantity subtracts from total — that\'s how short positions work.',
    },

    // ── SECTION 10: PART 3 — MONTE CARLO VAR (TEXT) ─────────────────────────────
    {
      type: 'text',
      content: `## Part 3: Monte Carlo Value at Risk

**VaR** answers: *"What is the most I can lose over N days, with X% confidence?"*

**Geometric Brownian Motion** simulates stock price evolution:

\`\`\`
S_T = S₀ × exp( (μ − σ²/2) × T  +  σ × √T × Z )

where:  Z ~ N(0,1) — one draw per simulation
        μ = annual drift,  σ = annual vol,  T = horizon (years)
\`\`\`

**Algorithm:**

\`\`\`
FOR i = 1..N:
    draw Z ~ N(0,1)
    compute S_T via GBM
    re-price all instruments at S_T
    losses[i] = today's portfolio value − value at T

SORT losses ascending

VaR at confidence p = losses[floor(p × N)]
  → VaR 95% = losses[floor(0.95 × N)]   (5% of scenarios exceed this)
  → VaR 99% = losses[floor(0.99 × N)]   (1% of scenarios exceed this)
\`\`\`

With 50,000 simulations the result is stable and matches Basel III regulatory reporting requirements.`,
    },

    // ── SECTION 11: MONTE CARLO VAR (RUNNABLE) ──────────────────────────────────
    {
      type: 'code',
      title: 'Monte Carlo VaR — 50,000 simulations',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <vector>
#include <algorithm>
#include <random>
#include <cmath>
#include <iomanip>

int main() {
    const double S0     = 155.0;           // current AAPL price
    const int    SHARES = 1000;            // portfolio: 1000 long shares
    const double MU     = 0.10;            // 10% annual return
    const double SIGMA  = 0.25;            // 25% annual vol
    const double T      = 10.0 / 252.0;   // 10-trading-day horizon
    const int    N      = 50000;

    std::mt19937 rng(std::random_device{}());
    std::normal_distribution<double> normal(0.0, 1.0);

    double initValue = S0 * SHARES;
    std::vector<double> losses(N);

    for (int i = 0; i < N; i++) {
        double z  = normal(rng);
        // GBM: simulate final stock price
        double ST = S0 * std::exp((MU - 0.5 * SIGMA * SIGMA) * T
                                  + SIGMA * std::sqrt(T) * z);
        losses[i] = initValue - ST * SHARES;   // positive = loss
    }

    std::sort(losses.begin(), losses.end());

    double var95 = losses[static_cast<int>(0.95 * N)];
    double var99 = losses[static_cast<int>(0.99 * N)];

    std::cout << std::fixed << std::setprecision(0);
    std::cout << "Portfolio: " << SHARES << " AAPL @ $" << S0
              << "  value=$" << initValue << std::endl;
    std::cout << "Simulations: " << N << "  Horizon: 10 days" << std::endl;
    std::cout << "VaR 95%: $" << var95
              << "  (won't lose more 95% of the time)" << std::endl;
    std::cout << "VaR 99%: $" << var99
              << "  (won't lose more 99% of the time)" << std::endl;
    return 0;
}`,
    },

    // ── SECTION 12: CALLOUT — RNG SEEDING ───────────────────────────────────────
    {
      type: 'callout',
      variant: 'warning',
      title: 'Always seed your RNG with std::random_device',
      content: '`std::mt19937 rng(42)` produces the **same 50,000 paths every run**. If your VaR model always draws the same scenarios, it is not actually sampling the distribution — it will report the exact same VaR every day regardless of market conditions. In production, always use `std::random_device{}()` as the seed. For reproducible unit tests only, document the fixed seed explicitly and never commit it to a production codebase.',
    },

    // ── SECTION 13: FILL-IN-BLANK — VaR PERCENTILE ──────────────────────────────
    {
      type: 'fill_in_blank',
      title: 'Extract VaR at 95% and 99% confidence levels',
      instruction: 'Given a sorted `losses` vector (ascending — most negative = biggest gain, most positive = biggest loss), compute VaR at 95% and 99% confidence. VaR at confidence level p = `losses[floor(p × N)]`.',
      codeBefore: `#include <iostream>
#include <vector>
#include <algorithm>
#include <iomanip>

int main() {
    // Synthetic loss distribution (10,000 scenarios, range -$8k to +$8k)
    int N = 10000;
    std::vector<double> losses(N);
    for (int i = 0; i < N; i++)
        losses[i] = -8000.0 + 16000.0 * i / (N - 1);
    std::sort(losses.begin(), losses.end());`,
      placeholder: `    // 95th percentile: 95% of scenarios have loss below this
    double var95 = losses[static_cast<int>(... * N)];
    // 99th percentile: 99% of scenarios have loss below this
    double var99 = losses[static_cast<int>(... * N)];`,
      solution: `    double var95 = losses[static_cast<int>(0.95 * N)];
    double var99 = losses[static_cast<int>(0.99 * N)];`,
      codeAfter: `    std::cout << std::fixed << std::setprecision(2);
    std::cout << "VaR 95%: $" << var95 << std::endl;
    std::cout << "VaR 99%: $" << var99 << std::endl;
    return 0;
}`,
      expectedOutput: 'VaR 95%: $',
    },

    // ── SECTION 14: QUIZ — DELTA NEUTRAL ────────────────────────────────────────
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
        'A delta-neutral portfolio has Σ(quantity × Δ) ≈ 0. If your options give you a net delta of +752, you short 752 shares of stock (delta = −752) to cancel it. After hedging, a $1 move in AAPL barely affects your portfolio value. This is how options market makers hedge their inventory daily.',
    },

    // ── SECTION 15: QUIZ — VAR MEANING ──────────────────────────────────────────
    {
      type: 'quiz',
      question: 'Your 10-day VaR at 99% confidence is $6,800. What does this mean?',
      options: [
        'You will never lose more than $6,800 over the next 10 days',
        'In 99% of simulated 10-day scenarios, your portfolio loss is less than $6,800',
        'Your average 10-day loss is $6,800',
        'You should sell $6,800 of positions immediately',
      ],
      answer: 1,
      explanation:
        'VaR is a statistical confidence interval, not a guarantee. "99% confidence" means that in 99 out of 100 simulated scenarios, the loss stays below VaR. The remaining 1% of scenarios (the "tail") can exceed VaR by any amount — which is why banks also compute Expected Shortfall (CVaR), the average loss conditional on exceeding VaR.',
    },

    // ── SECTION 16: QUIZ — UNIQUE_PTR ───────────────────────────────────────────
    {
      type: 'quiz',
      question: 'Why does the Portfolio class use `std::unique_ptr<Instrument>` instead of a raw `Instrument*`?',
      options: [
        'unique_ptr is faster than raw pointers',
        'unique_ptr automatically deletes the Instrument when the Position is destroyed, preventing memory leaks',
        'Raw pointers cannot hold derived classes like Stock or Bond',
        'unique_ptr is required to call virtual methods',
      ],
      answer: 1,
      explanation:
        'unique_ptr follows RAII: when a Position (and its unique_ptr member) is destroyed, the Instrument it owns is automatically deleted — no manual `delete` needed. With raw pointers, every code path that exits a function must remember to call `delete`. In a system processing millions of orders, a single forgotten `delete` causes a memory leak that eventually crashes the system.',
    },
  ],
}

export default lesson
