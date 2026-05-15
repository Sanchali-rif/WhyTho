# WhyTho

### Short Project Description
**WhyTho** is a real-time Chrome Extension designed for Computer Science students practicing on platforms like LeetCode and HackerRank. While standard compilers and linters catch syntax errors, they fail to explain *why* underlying algorithmic logic is flawed. WhyTho acts as an embedded CS tutor that analyzes live code, detects logical fallacies (e.g., Off-by-One errors, Infinite Loops), and explains the root cause by mapping it to core CS fundamentals. It provides immediate, contextual feedback through side-by-side code diffs and interactive execution flowcharts directly within the browser workspace.

### Implementation Details
* **Frontend (Chrome Extension):** Built as a Single Page Application (SPA) using **React 18** and **Vite** (via the Vite Chrome Extension plugin for fast HMR). The UI is styled with **Tailwind CSS** to create a compact, themeable (Dark/Light mode) VS Code aesthetic that fits cleanly into a browser side-panel.
* **Backend:** A scalable REST API built with **Node.js** and **Express.js** handles incoming analysis requests, formats responses, and securely manages API keys.
* **AI Engine:** Powered by the **Google Gemini API**. We utilize advanced system prompting to force the model to output strict JSON containing the identified CS concept gap, a plain-text explanation, and the specific syntax changes.
* **Logic Visualization:** Algorithmic flow is generated dynamically by passing AI-generated string syntax into **Mermaid.js**, turning raw code logic into visual, node-based execution graphs.
* **Data Tracking:** **MongoDB** is integrated to store user session data and track historical learning gaps over time.

### Project Architecture
The system operates on a continuous, real-time feedback loop between the student's active browser tab and the backend AI engine:

1. **DOM Scraping (The Listener):** A Chrome Extension Content Script is injected into the webpage (e.g., LeetCode). It actively targets and extracts the raw code string from the site's Monaco Editor DOM elements.
2. **Debounce Optimization:** To prevent excessive API costs and rate-limiting, the frontend utilizes a custom 2-second debounce mechanism. Analysis is only triggered when the user pauses typing.
3. **Data Routing:** Upon trigger, the extension fires a `POST` request containing the live `code_string` to our Node/Express backend (`/analyze` endpoint).
4. **LLM Evaluation:** The backend proxies the payload to the Gemini API alongside a strict "CS Educator" system prompt. The LLM evaluates the underlying logic, identifies the foundational CS error, and returns a structured JSON payload.
5. **UI Rendering:** The backend passes the JSON back to the React frontend. The extension's sidebar updates its state, rendering the CS Concept Card, the Red/Green Code Diff Viewer, and the dynamically generated flow visualizer.
