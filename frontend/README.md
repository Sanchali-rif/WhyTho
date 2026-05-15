# 🤔 WhyTho 

> **Your real-time CS tutor for underlying logic gaps.**
> Built as a Chrome Extension for LeetCode and HackerRank.

![WhyTho Extension Demo](./placeholder-for-your-screenshot.png)

## 🚨 The Problem
Compilers catch syntax errors. Linters catch bad formatting. Stack traces tell you *where* the code broke. **But nothing tells you *why* the underlying logic is flawed.** When Computer Science students hit a wall, existing IDEs and browser-based coding platforms fail to explain the conceptual gap. Students fall back to trial-and-error, miss the root cause, and never connect their mistakes to core CS fundamentals.

## 💡 The Solution
**WhyTho** is a Chrome Extension that lives directly in the student's browser workspace. It analyzes live code in real-time, detects logical and conceptual errors (like Off-by-One, Pointer Aliasing, or Infinite Loops), and explains the gap using plain English and interactive visualizations.

### ✨ Key Features
* **Live DOM Syncing:** Automatically extracts your code from LeetCode or HackerRank editors. Uses a 2-second debounce so it only analyzes when you pause typing.
* **CS Concept Mapping:** Doesn't just give you the answer. Maps your specific error to a fundamental Computer Science concept.
* **Code Diff Viewer:** A native, VS Code-style red/green diff viewer to show the structural difference between your flawed logic and the correct approach.
* **Interactive Flow Visualizer:** Transforms your raw code into a node-based execution flowchart, allowing you to step through the logic and understand variable states at the exact moment of failure.
* **Seamless Theming:** Fully supports Dark and Light modes to match your IDE preferences.

---

## 🛠️ The Tech Stack

**Frontend (The Extension)**
* **React 18** (UI Components & State Management)
* **Vite** (Build tool + Chrome Extension Plugin for HMR)
* **Tailwind CSS** (Rapid styling & theming)
* **Lucide React** (Minimalist iconography)

**Backend (The Brain)**
* **Node.js & Express** (REST API)
* **GEMINI API** (Complex logic analysis and JSON parsing)
* **MongoDB** (Session tracking and learning gap analytics)

---

## 🚀 Quick Start (Local Development)

Because this is a Chrome Extension + Backend duo, you will need to run two terminal windows.

