import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-4',
  slug: 'stl-financial-data-structures',
  title: 'STL & Data Structures',
  subtitle: 'Vectors, maps, and order books — the containers of finance',
  estimatedMinutes: 40,
  sections: [
    {
      type: 'text',
      content: `## The Standard Template Library (STL)

The STL is C++'s built-in collection of data structures and algorithms. Choosing the right container is **critical for performance** in financial systems.

| Container | Time Complexity | Use In Finance |
|---|---|---|
| \`std::vector\` | O(1) access, O(n) insert middle | Price history, return series |
| \`std::deque\` | O(1) front & back insert | Sliding window calculations |
| \`std::map\` | O(log n) insert/find, **sorted** | Order books (price levels sorted) |
| \`std::unordered_map\` | O(1) avg insert/find | Lookup by symbol ID |
| \`std::priority_queue\` | O(log n) insert, O(1) top | Best bid/ask extraction |

In an **order book** (the heart of any exchange), prices must be sorted. Best bid = highest buy price. Best ask = lowest sell price. \`std::map\` gives you this sorting automatically.`,
    },
    {
      type: 'code',
      title: 'Sliding Window Moving Average with std::deque',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <deque>
#include <vector>
#include <iomanip>

class MovingAverage {
private:
    int windowSize;
    std::deque<double> window;
    double windowSum;

public:
    MovingAverage(int size) : windowSize(size), windowSum(0.0) {}

    double add(double price) {
        window.push_back(price);
        windowSum += price;
        if ((int)window.size() > windowSize) {
            windowSum -= window.front();
            window.pop_front();
        }
        return windowSum / window.size();
    }

    bool isReady() const { return (int)window.size() == windowSize; }
};

int main() {
    std::vector<double> prices = {
        100.0, 101.5, 103.2, 102.8, 104.1,
        105.6, 104.9, 106.3, 107.1, 108.0
    };

    MovingAverage ma3(3);
    MovingAverage ma5(5);

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Day | Price  | MA(3)  | MA(5)  | Signal" << std::endl;
    std::cout << "----|--------|--------|--------|--------" << std::endl;

    for (int i = 0; i < (int)prices.size(); i++) {
        double a3 = ma3.add(prices[i]);
        double a5 = ma5.add(prices[i]);

        std::string signal = "WAIT";
        if (ma3.isReady() && ma5.isReady())
            signal = (a3 > a5) ? "BUY " : "SELL";

        printf("%3d | %6.2f | %6.2f | %6.2f | %s\\n",
               i + 1, prices[i], a3, a5, signal.c_str());
    }
    return 0;
}`,
    },
    {
      type: 'text',
      content: `## The Order Book: Heart of an Exchange

Every stock exchange maintains an **order book** — a list of all pending buy (bid) and sell (ask) orders at each price level.

- **Bids** are sorted **descending** (highest price first = best price for seller)
- **Asks** are sorted **ascending** (lowest price first = best price for buyer)
- **Spread** = best ask price − best bid price
- **Mid-price** = (best ask + best bid) / 2 — used as a "fair value" estimate

Market makers continuously place orders on both sides to profit from the spread. HFT firms build ultra-fast order book implementations in C++.`,
    },
    {
      type: 'code',
      title: 'Limit Order Book with std::map',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <map>
#include <string>
#include <iomanip>
#include <functional>

class OrderBook {
private:
    // Bids: descending (highest price first)
    std::map<double, int, std::greater<double>> bids;
    // Asks: ascending (lowest price first — default)
    std::map<double, int> asks;
    std::string symbol;

public:
    explicit OrderBook(std::string sym) : symbol(sym) {}

    void addBid(double price, int qty) { bids[price] += qty; }
    void addAsk(double price, int qty) { asks[price] += qty; }

    double bestBid() const { return bids.empty() ? 0.0 : bids.begin()->first; }
    double bestAsk() const { return asks.empty() ? 0.0 : asks.begin()->first; }
    double spread()  const { return bestAsk() - bestBid(); }
    double midPrice() const { return (bestBid() + bestAsk()) / 2.0; }

    void printTopOfBook(int levels = 3) const {
        std::cout << std::fixed << std::setprecision(2);
        std::cout << "\\n=== " << symbol << " Order Book ===" << std::endl;
        std::cout << "ASKS (sell):" << std::endl;
        auto it = asks.begin();
        for (int i = 0; i < levels && it != asks.end(); i++, ++it)
            printf("  $%.2f  x  %d shares\\n", it->first, it->second);
        printf("  ---- spread: $%.4f ----\\n", spread());
        std::cout << "BIDS (buy):" << std::endl;
        auto bit = bids.begin();
        for (int i = 0; i < levels && bit != bids.end(); i++, ++bit)
            printf("  $%.2f  x  %d shares\\n", bit->first, bit->second);
        printf("  Mid-price: $%.4f\\n", midPrice());
    }
};

int main() {
    OrderBook book("AAPL");

    // Simulate market maker quoting
    book.addAsk(150.05, 500);
    book.addAsk(150.10, 300);
    book.addAsk(150.15, 800);
    book.addBid(150.00, 600);
    book.addBid(149.95, 400);
    book.addBid(149.90, 1000);

    book.printTopOfBook();
    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'Why does the order book use std::map<double, int, std::greater<double>> for bids?',
      options: [
        'To sort bid prices in ascending order',
        'To sort bid prices in descending order so the highest (best) bid is first',
        'Because std::greater makes insertions faster',
        'To allow duplicate price levels',
      ],
      answer: 1,
      explanation:
        'The best bid is the highest buy price. std::greater<double> as the comparator makes std::map sort in descending order, so bids.begin() always gives you the best (highest) bid price directly.',
    },
    {
      type: 'quiz',
      question: 'What is the "spread" in an order book?',
      options: [
        'The total number of orders',
        'The difference between the best ask and best bid prices',
        'The average of all prices',
        'The largest single order size',
      ],
      answer: 1,
      explanation:
        'Spread = best ask − best bid. A narrow spread means a liquid market (easy to trade). Market makers profit from the spread by buying at the bid and selling at the ask. HFT firms compete to narrow spreads.',
    },
  ],
}

export default lesson
