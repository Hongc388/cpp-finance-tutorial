import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-7',
  slug: 'build-trading-system',
  title: 'Build a Trading System',
  subtitle: 'A complete matching engine from scratch',
  estimatedMinutes: 50,
  sections: [
    {
      type: 'text',
      content: `## What is a Matching Engine?

The **matching engine** is the core of every exchange (NYSE, NASDAQ, CME). It receives buy and sell orders and matches them according to **price-time priority**:

1. Best price gets matched first (highest bid matches lowest ask)
2. Among orders at the same price, earlier orders match first

This is called **FIFO (First In, First Out)** matching, the global standard.

### Order Types

- **Limit order:** "Buy 100 shares of AAPL at $150.00 or better." Rests in the book if not immediately matchable.
- **Market order:** "Buy 100 shares of AAPL at whatever price is available." Matches immediately against the best available.

### The FIX Protocol

In real systems, orders arrive via the **FIX (Financial Information eXchange)** protocol — an industry standard message format. A buy order message looks like:
\`35=D|49=CLIENT1|55=AAPL|54=1|38=100|44=150.00|40=2\`

Our implementation abstracts this into a simple struct.`,
    },
    {
      type: 'code',
      title: 'Complete Limit Order Book Matching Engine',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <map>
#include <vector>
#include <string>
#include <functional>
#include <iomanip>

enum class Side   { BUY, SELL };
enum class Status { PENDING, PARTIALLY_FILLED, FILLED, CANCELLED };

struct Order {
    int         id;
    std::string symbol;
    Side        side;
    double      price;
    int         quantity;
    int         filledQty{0};
    Status      status{Status::PENDING};

    Order(int id, std::string sym, Side s, double p, int q)
        : id(id), symbol(sym), side(s), price(p), quantity(q) {}

    int remaining() const { return quantity - filledQty; }
};

struct Trade {
    int    buyId, sellId;
    double price;
    int    qty;
};

class MatchingEngine {
private:
    std::map<double, std::vector<Order>, std::greater<double>> bids;
    std::map<double, std::vector<Order>>                       asks;
    std::vector<Trade> trades;
    int nextId = 1;

    void tryMatch() {
        while (!bids.empty() && !asks.empty()) {
            auto& [bidPrice, bidQueue] = *bids.begin();
            auto& [askPrice, askQueue] = *asks.begin();
            if (bidPrice < askPrice) break;  // no match

            Order& bid = bidQueue.front();
            Order& ask = askQueue.front();
            int    qty = std::min(bid.remaining(), ask.remaining());

            trades.push_back({bid.id, ask.id, askPrice, qty});
            printf("  TRADE: %d shares @ $%.2f  (buy#%d fills sell#%d)\\n",
                   qty, askPrice, bid.id, ask.id);

            bid.filledQty += qty;
            ask.filledQty += qty;
            bid.status = (bid.remaining() == 0) ? Status::FILLED : Status::PARTIALLY_FILLED;
            ask.status = (ask.remaining() == 0) ? Status::FILLED : Status::PARTIALLY_FILLED;

            if (ask.remaining() == 0) {
                askQueue.erase(askQueue.begin());
                if (askQueue.empty()) asks.erase(asks.begin());
            }
            if (bid.remaining() == 0) {
                bidQueue.erase(bidQueue.begin());
                if (bidQueue.empty()) bids.erase(bids.begin());
            }
        }
    }

public:
    int submit(const std::string& sym, Side side, double price, int qty) {
        Order order(nextId++, sym, side, price, qty);
        int   id = order.id;
        printf("ORDER #%d: %s %d @ $%.2f\\n",
               id, side == Side::BUY ? "BUY" : "SELL", qty, price);

        if (side == Side::BUY) {
            bids[price].push_back(order);
        } else {
            asks[price].push_back(order);
        }
        tryMatch();
        return id;
    }

    void printBook(int levels = 3) const {
        printf("\\n%-20s%s\\n", "ASKS (sell)", "QTY");
        auto ait = asks.begin();
        for (int i = 0; i < levels && ait != asks.end(); i++, ++ait) {
            int total = 0;
            for (auto& o : ait->second) total += o.remaining();
            printf("  $%.2f               %d\\n", ait->first, total);
        }
        if (!bids.empty() && !asks.empty())
            printf("  --- spread: $%.4f ---\\n", asks.begin()->first - bids.begin()->first);
        auto bit = bids.begin();
        for (int i = 0; i < levels && bit != bids.end(); i++, ++bit) {
            int total = 0;
            for (auto& o : bit->second) total += o.remaining();
            printf("  $%.2f               %d\\n", bit->first, total);
        }
        printf("%-20s%s\\n", "BIDS (buy)", "QTY");
        printf("Total trades executed: %d\\n", (int)trades.size());
    }
};

int main() {
    MatchingEngine engine;

    printf("=== MARKET SETUP (passive orders) ===\\n");
    engine.submit("AAPL", Side::SELL, 150.10, 300);
    engine.submit("AAPL", Side::SELL, 150.05, 500);
    engine.submit("AAPL", Side::BUY,  150.00, 600);
    engine.submit("AAPL", Side::BUY,  149.95, 400);
    engine.printBook();

    printf("\\n=== AGGRESSIVE BUYER ENTERS ===\\n");
    engine.submit("AAPL", Side::BUY, 150.08, 700);  // hits the best ask
    engine.printBook();

    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Adding a Simple Strategy Layer

Real trading systems separate the **matching engine** from the **strategy** that decides when to submit orders. The strategy observes market data and generates order signals.

A simple mean-reversion strategy:
- Compute a rolling Z-score of the price
- Z-score > +2: price is high → SHORT (sell)
- Z-score < -2: price is low → BUY
- |Z-score| < 0.5: close the position`,
    },
    {
      type: 'code',
      title: 'Simple Mean-Reversion Strategy',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
#include <iomanip>
#include <string>

double vectorMean(const std::vector<double>& v) {
    return std::accumulate(v.begin(), v.end(), 0.0) / v.size();
}

double vectorStddev(const std::vector<double>& v) {
    double m = vectorMean(v);
    double sq = 0;
    for (double x : v) sq += (x - m) * (x - m);
    return std::sqrt(sq / v.size());
}

class MeanReversionStrategy {
private:
    int windowSize;
    std::vector<double> history;
    int position{0};  // +100 = long, -100 = short, 0 = flat

public:
    explicit MeanReversionStrategy(int window) : windowSize(window) {}

    std::string onPrice(double price) {
        history.push_back(price);
        if ((int)history.size() > windowSize)
            history.erase(history.begin());
        if ((int)history.size() < windowSize) return "WAIT";

        double mean   = vectorMean(history);
        double stddev = vectorStddev(history);
        if (stddev < 1e-10) return "FLAT";
        double zScore = (price - mean) / stddev;

        std::string signal = "HOLD";
        if (zScore > 2.0 && position >= 0) {
            position = -100;
            signal   = "SELL (z=" + std::to_string((int)(zScore*10)/10.0) + ")";
        } else if (zScore < -2.0 && position <= 0) {
            position = 100;
            signal   = "BUY  (z=" + std::to_string((int)(zScore*10)/10.0) + ")";
        } else if (std::abs(zScore) < 0.5 && position != 0) {
            signal   = (position > 0 ? "SELL" : "BUY ") + std::string(" (exit)");
            position = 0;
        }
        return signal;
    }
};

int main() {
    // Simulate a mean-reverting price series
    std::vector<double> prices = {
        100, 101, 99, 102, 98, 103, 97, 101, 100, 99,
        106, 107, 105, 100, 98, 95, 94, 99, 101, 100
    };

    MeanReversionStrategy strat(10);

    printf("%-5s %-8s %-20s\\n", "Day", "Price", "Signal");
    printf("%s\\n", std::string(35, '-').c_str());
    for (int i = 0; i < (int)prices.size(); i++) {
        std::string sig = strat.onPrice(prices[i]);
        printf("%-5d $%-7.2f %s\\n", i + 1, prices[i], sig.c_str());
    }
    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'What does "price-time priority" mean in a matching engine?',
      options: [
        'Large orders get matched before small ones',
        'Best price is matched first; among equal prices, earliest order is matched first',
        'Orders from institutional clients get priority',
        'The most recent order always gets matched first',
      ],
      answer: 1,
      explanation:
        'Price-time priority (FIFO matching) is the global standard. Best price wins first. If two orders are at the same price, the one that arrived earlier gets priority. This incentivises market makers to quote tight prices continuously.',
    },
    {
      type: 'quiz',
      question: 'What is a "limit order"?',
      options: [
        'An order to buy/sell at the current market price immediately',
        'An order to buy/sell at a specific price or better — it rests in the book if not immediately matchable',
        'An order that expires at market close',
        'An order limited to 100 shares',
      ],
      answer: 1,
      explanation:
        'A limit order specifies a price: "Buy at $150 or less." If no seller is at $150 or below right now, the order goes into the order book and waits. A market order fills immediately at whatever price is available.',
    },
  ],
}

export default lesson
