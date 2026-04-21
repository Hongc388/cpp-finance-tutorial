import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-0',
  slug: 'why-cpp-finance',
  title: 'Why C++ in Finance?',
  subtitle: 'Understand why Wall Street runs on C++',
  estimatedMinutes: 10,
  sections: [
    {
      type: 'text',
      content: `## The Core Reason: Speed Costs Money

In modern markets, trades are executed in **microseconds** (millionths of a second). A firm that is 1 microsecond slower than a competitor on every trade can lose hundreds of millions of dollars per year. This is called **High-Frequency Trading (HFT)**.

| Language | Relative Speed | Used For In Finance |
|---|---|---|
| **C++** | Fastest (nanoseconds) | HFT engines, pricing cores, risk engines |
| Java | ~2–5× slower | Mid-tier trading systems |
| Python | ~50–100× slower | Research, prototyping, scripting |

C++ compiles directly to **machine code**. There is no virtual machine, no garbage collector pausing your program at the worst moment, and you control memory yourself. In finance, that control = money.`,
    },
    {
      type: 'text',
      content: `## Where C++ Is Used on Wall Street

1. **High-Frequency Trading (HFT)** — Firms like Citadel, Jane Street, Virtu Financial. Orders placed and cancelled within microseconds.
2. **Derivatives Pricing Engines** — Calculating the fair value of options, futures, and swaps.
3. **Risk Management Systems** — Value-at-Risk (VaR), stress testing portfolios.
4. **Order Management Systems (OMS)** — The plumbing that routes your buy/sell orders.
5. **Market Data Feed Handlers** — Processing millions of price updates per second from exchanges.

Firms like **Citadel Securities** operate at the bleeding edge of technology. Their C++ engineers are already preparing for **C++26**, the next language standard — the language keeps evolving for performance.`,
    },
    {
      type: 'quiz',
      question: 'Why do High-Frequency Trading firms prefer C++ over Python?',
      options: [
        'Python has no math libraries',
        'C++ runs orders of magnitude faster with no garbage collection pauses',
        'Python cannot connect to the internet',
        'C++ is easier to learn',
      ],
      answer: 1,
      explanation:
        'C++ compiles to native machine code and gives you full memory control — no GC pauses. In HFT, even a microsecond pause can mean missed trades. Python is ~50–100× slower at runtime.',
    },
    {
      type: 'quiz',
      question: 'What is a "garbage collector" and why is it a problem in HFT?',
      options: [
        'A program that cleans up unused files on disk',
        'An automatic memory manager that can pause your program unpredictably',
        'A tool for finding bugs in code',
        'A financial term for clearing bad trades',
      ],
      answer: 1,
      explanation:
        'Languages like Java and Python use garbage collectors that automatically free unused memory — but they can pause program execution at any moment. In HFT, an unexpected pause = missed opportunity. C++ gives you manual memory control, so no surprise pauses.',
    },
  ],
}

export default lesson
