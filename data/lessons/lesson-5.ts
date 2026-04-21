import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-5',
  slug: 'numerical-methods-black-scholes',
  title: 'Numerical Methods',
  subtitle: 'Black-Scholes option pricing and Monte Carlo simulation',
  estimatedMinutes: 60,
  sections: [
    {
      type: 'text',
      content: `## What is an Option?

A stock **option** is a contract giving you the RIGHT (not obligation) to buy or sell a stock at a fixed **strike price K** before **expiry date T**.

- **Call option:** Right to BUY at K. Profitable if stock rises above K.
- **Put option:** Right to SELL at K. Profitable if stock falls below K.

**Example:** You buy a Call on AAPL, strike $150, expiry in 3 months. If AAPL rises to $180, you exercise at $150 and immediately sell at $180 = $30 profit per share.

## The Black-Scholes Model (1973, Nobel Prize)

Fischer Black and Myron Scholes derived a closed-form formula for European option prices:

\`\`\`
C = S·N(d₁) - K·e^(-rT)·N(d₂)
P = K·e^(-rT)·N(-d₂) - S·N(-d₁)

d₁ = [ln(S/K) + (r + σ²/2)·T] / (σ√T)
d₂ = d₁ - σ√T
\`\`\`

Where:
- **S** = current stock price
- **K** = strike price
- **r** = risk-free interest rate (annualized)
- **σ (sigma)** = volatility of the stock (annualized)
- **T** = time to expiration in years
- **N(x)** = cumulative normal distribution function`,
    },
    {
      type: 'text',
      content: `## The Greeks: Option Sensitivities

After pricing, traders compute **"the Greeks"** — how sensitive the option price is to each input:

| Greek | Measures | Use |
|---|---|---|
| **Delta** (Δ) | dPrice/dStock | How much option moves per $1 stock move |
| **Gamma** (Γ) | dDelta/dStock | Rate of change of delta |
| **Vega** (ν) | dPrice/dVolatility | P&L per 1% vol move |
| **Theta** (θ) | dPrice/dTime | Daily time decay (usually negative) |
| **Rho** (ρ) | dPrice/dRate | Sensitivity to interest rates |

A **delta-neutral** portfolio has Δ ≈ 0, meaning the portfolio doesn't move when the stock price moves slightly. This is a core risk management technique at every bank.`,
    },
    {
      type: 'code',
      title: 'Black-Scholes Pricer with Greeks',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <iomanip>

double normalCDF(double x) {
    return 0.5 * std::erfc(-x / std::sqrt(2.0));
}

double normalPDF(double x) {
    return std::exp(-0.5 * x * x) / std::sqrt(2.0 * M_PI);
}

struct BSResult {
    double call, put;
    double delta_call, delta_put;
    double gamma, vega;
    double theta_call, theta_put;
};

BSResult blackScholes(double S, double K, double r, double sigma, double T) {
    double sqrtT = std::sqrt(T);
    double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    double d2 = d1 - sigma * sqrtT;
    double df = std::exp(-r * T);  // discount factor

    BSResult res;
    res.call = S * normalCDF(d1) - K * df * normalCDF(d2);
    res.put  = K * df * normalCDF(-d2) - S * normalCDF(-d1);

    res.delta_call = normalCDF(d1);
    res.delta_put  = normalCDF(d1) - 1.0;
    res.gamma = normalPDF(d1) / (S * sigma * sqrtT);
    res.vega  = S * normalPDF(d1) * sqrtT / 100.0;  // per 1% vol
    double decay = -(S * normalPDF(d1) * sigma) / (2.0 * sqrtT);
    res.theta_call = (decay - r * K * df * normalCDF(d2))  / 365.0;
    res.theta_put  = (decay + r * K * df * normalCDF(-d2)) / 365.0;

    return res;
}

int main() {
    double S = 150.0, K = 155.0, r = 0.05, sigma = 0.25, T = 0.25;

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Stock=$" << S << "  Strike=$" << K
              << "  Vol=" << sigma*100 << "%  r=" << r*100 << "%  T=" << T << "yr" << std::endl;

    BSResult p = blackScholes(S, K, r, sigma, T);

    std::cout << "\\nPRICES:  Call=$" << p.call << "  Put=$" << p.put << std::endl;
    std::cout << "\\nGREEKS:" << std::endl;
    printf("  Delta:  Call=%+.4f   Put=%+.4f  ($ per $1 stock move)\\n",
           p.delta_call, p.delta_put);
    printf("  Gamma:  %.6f  (delta change per $1)\\n", p.gamma);
    printf("  Vega:   $%.4f  (per 1%% vol move)\\n", p.vega);
    printf("  Theta:  Call=$%.4f/day  Put=$%.4f/day\\n",
           p.theta_call, p.theta_put);

    // Sensitivity table
    std::cout << "\\n--- Call price vs volatility ---" << std::endl;
    printf("%-10s  %-10s\\n", "Vol (%)", "Call ($)");
    for (double v = 0.10; v <= 0.50; v += 0.10) {
        auto r2 = blackScholes(S, K, r, v, T);
        printf("%-10.0f  $%-10.4f\\n", v * 100, r2.call);
    }

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Monte Carlo Simulation

**Monte Carlo** simulates thousands of possible future scenarios and averages the results. Banks use it for:
- Pricing complex derivatives that have no closed-form solution
- Computing Value-at-Risk (VaR)
- Stress testing portfolios

### Geometric Brownian Motion (GBM)

The standard model for stock price evolution. At each time step:

\`S(t+dt) = S(t) × exp[(μ - σ²/2)dt + σ√dt × Z]\`

where Z is a standard normal random number. This creates a random walk with upward drift (μ) and volatility (σ).

### Value at Risk (VaR)

"With 95% confidence, we won't lose more than $X over the next N days." Banks compute this **daily** and report it to regulators. VaR = 5th percentile of the simulated P&L distribution.`,
    },
    {
      type: 'code',
      title: 'Monte Carlo Option Pricing and VaR',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <cmath>
#include <random>
#include <vector>
#include <algorithm>
#include <numeric>
#include <iomanip>

double simulateFinalPrice(double S0, double mu, double sigma, double T,
                          std::mt19937& rng, std::normal_distribution<>& norm) {
    int steps = 252;
    double dt = T / steps;
    double price = S0;
    for (int i = 0; i < steps; i++)
        price *= std::exp((mu - 0.5 * sigma * sigma) * dt
                         + sigma * std::sqrt(dt) * norm(rng));
    return price;
}

int main() {
    double S0 = 100.0, mu = 0.08, sigma = 0.20, T = 1.0;
    double K = 105.0, r = 0.05;
    int N = 50000;

    std::mt19937 rng(42);
    std::normal_distribution<> norm(0.0, 1.0);

    std::vector<double> prices(N), callPayoffs(N);
    for (int i = 0; i < N; i++) {
        prices[i]      = simulateFinalPrice(S0, mu, sigma, T, rng, norm);
        callPayoffs[i] = std::max(prices[i] - K, 0.0);
    }

    double callPrice = std::accumulate(callPayoffs.begin(), callPayoffs.end(), 0.0)
                       / N * std::exp(-r * T);

    std::sort(prices.begin(), prices.end());
    double var95 = prices[(int)(0.05 * N)];
    double var99 = prices[(int)(0.01 * N)];

    std::cout << std::fixed << std::setprecision(2);
    printf("Monte Carlo Call Price: $%.4f  (%d simulations)\\n", callPrice, N);
    printf("\\nPrice Distribution After 1 Year:\\n");
    printf("  5th pct (worst 5%%):  $%.2f\\n", var95);
    printf("  Median:              $%.2f\\n", prices[N / 2]);
    printf("  95th pct:            $%.2f\\n", prices[(int)(0.95 * N)]);
    printf("\\nValue at Risk (VaR) from $%.2f:\\n", S0);
    printf("  VaR 95%%: worst case $%.2f  (max loss $%.2f)\\n", var95, S0 - var95);
    printf("  VaR 99%%: worst case $%.2f  (max loss $%.2f)\\n", var99, S0 - var99);

    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'What does "Delta" measure for an option?',
      options: [
        'The time until expiration',
        'How much the option price changes per $1 move in the stock price',
        'The volatility of the stock',
        'The risk-free interest rate sensitivity',
      ],
      answer: 1,
      explanation:
        'Delta (Δ) = ∂C/∂S — the partial derivative of option price with respect to stock price. A call with delta 0.5 means for every $1 the stock rises, the call rises ~$0.50. Delta is also used for delta hedging — buying/selling shares to neutralize directional risk.',
    },
    {
      type: 'quiz',
      question: 'What is Value at Risk (VaR) at 95% confidence?',
      options: [
        'The maximum possible loss under any scenario',
        'The loss that will NOT be exceeded 95% of the time',
        'The average loss across all scenarios',
        'The profit expected 95% of the time',
      ],
      answer: 1,
      explanation:
        'VaR 95% means: "In 95% of scenarios we lose less than this amount; in the worst 5% of scenarios we lose more." Regulators require banks to hold capital equal to their VaR. It\'s the 5th percentile of the loss distribution.',
    },
  ],
}

export default lesson
