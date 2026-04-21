import type { Lesson } from '@/lib/types'

const lesson: Lesson = {
  id: 'lesson-1',
  slug: 'environment-setup',
  title: 'Environment Setup',
  subtitle: 'Install a compiler and write your first C++ program',
  estimatedMinutes: 15,
  sections: [
    {
      type: 'text',
      content: `## Install a C++ Compiler

**macOS** — Run in your terminal:
\`\`\`bash
xcode-select --install
\`\`\`
This installs Clang, Apple's C++ compiler.

**Windows** — Download [Visual Studio Community](https://visualstudio.microsoft.com/) (free) and select the "Desktop development with C++" workload. Or install **MinGW-w64** for a lighter setup.

**Linux (Ubuntu/Debian)**:
\`\`\`bash
sudo apt update && sudo apt install g++ build-essential
\`\`\`

## Choose an IDE

Use **VS Code** with the **C/C++** extension by Microsoft. It gives you:
- Syntax highlighting
- IntelliSense (autocomplete)
- Integrated terminal to compile and run`,
    },
    {
      type: 'text',
      content: `## How Compilation Works

\`\`\`
Source code (.cpp)  →  Compiler (g++/clang++)  →  Binary (executable)
\`\`\`

Unlike Python which interprets line-by-line at runtime, C++ is **compiled** ahead of time into raw machine instructions. This is why it's so fast — by the time you run it, the computer reads native instructions directly.

**Finance analogy:** The \`.cpp\` source file is like a trade order. The compiler is the exchange that processes it into an actual executed trade (the binary).`,
    },
    {
      type: 'code',
      title: 'Your First C++ Program',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>

int main() {
    std::cout << "Welcome to C++ in Finance!" << std::endl;
    return 0;
}`,
    },
    {
      type: 'text',
      content: `## Compiling From the Terminal

\`\`\`bash
g++ -std=c++17 hello_finance.cpp -o hello_finance
./hello_finance
\`\`\`

- \`g++\` — the compiler
- \`-std=c++17\` — use the C++17 standard (modern C++, released 2017)
- \`-o hello_finance\` — name the output binary
- \`./hello_finance\` — run it

> Always use \`-std=c++17\` or \`-std=c++20\`. Financial codebases use modern C++ features.`,
    },
    {
      type: 'code',
      title: 'Printing Financial Data',
      language: 'cpp',
      runnable: true,
      code: `#include <iostream>
#include <iomanip>  // for formatting numbers

int main() {
    std::string ticker   = "AAPL";
    double      price    = 150.75;
    int         shares   = 500;
    double      total    = price * shares;

    // std::fixed and std::setprecision control decimal places
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Ticker: " << ticker   << std::endl;
    std::cout << "Price:  $" << price   << std::endl;
    std::cout << "Shares: "  << shares  << std::endl;
    std::cout << "Total:  $" << total   << std::endl;

    return 0;
}`,
    },
    {
      type: 'quiz',
      question: 'What does the -std=c++17 flag do when compiling?',
      options: [
        'It runs the program 17 times',
        'It tells the compiler to use the C++17 language standard',
        'It sets the program version to 17',
        'It enables debug mode',
      ],
      answer: 1,
      explanation:
        'The -std=c++17 flag tells g++ to compile using the C++17 standard. Modern financial codebases use C++17 or C++20 features like structured bindings, std::optional, and fold expressions.',
    },
  ],
}

export default lesson
