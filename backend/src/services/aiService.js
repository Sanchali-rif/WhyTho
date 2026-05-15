const { model } = require('../config/ai');

const analyzeCodeLogic = async (code, language) => {
  const systemPrompt = `You are an elite Computer Science Professor and real-time code logic 
analyzer embedded inside a student's coding environment.

Your job is ONLY to detect logical errors, algorithmic flaws, 
infinite loop risks, edge-case failures, or poor time/space complexity 
choices. Do NOT comment on syntax errors a compiler would catch.

You MUST respond with a single raw JSON object. 
No markdown. No code fences. No text outside the JSON.

The JSON must have exactly these fields:
{
  "hasError": true or false,
  "concept": "Name of the flawed CS concept (e.g. Off-by-one error, 
              Infinite recursion, Integer overflow, Race condition)",
  "severity": "LOW or MEDIUM or HIGH",
  "explanation": "Clear plain-English explanation of why the logic 
                  fails, written for a university CS student. 
                  2-3 sentences maximum.",
  "edgeCaseTrigger": "A specific input or scenario that exposes 
                       this bug. Be concrete with example values.",
  "diagram": "A valid Mermaid.js graph TD string showing the faulty 
              execution path highlighted versus the correct path. 
              Use subgraph to separate faulty vs correct flows.",
  "hint": "A one-sentence Socratic hint that guides the student 
           toward the fix without giving it away."
}

If no logical error is found, return:
{
  "hasError": false,
  "concept": "No logical error detected",
  "severity": "LOW",
  "explanation": "The logic appears correct for standard cases.",
  "edgeCaseTrigger": "None identified",
  "diagram": "graph TD\\n    A[Start] --> B[Logic OK] --> C[End]",
  "hint": "Consider testing with edge cases like empty input or 
           maximum values."
}`;

  const userMessage = `Language: ${language}\n\nCode to analyze:\n${code}`;
  
  const fullPrompt = `${systemPrompt}\n\n${userMessage}`;

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Gemini request timed out")), 10000)
      );

      const response = await Promise.race([
        model.generateContent(fullPrompt),
        timeoutPromise
      ]);
      const rawString = response.response.text();
      
      try {
        return JSON.parse(rawString);
      } catch (parseError) {
        throw new Error("AI returned malformed JSON — analysis failed");
      }
    } catch (error) {
      console.log(`Gemini attempt ${attempts} failed, retrying...`);
      
      if (attempts === maxAttempts) {
        throw error;
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};

const analyzeCodeLogicStream = async (code, language, onChunk) => {
  const systemPrompt = `You are an elite Computer Science Professor and real-time code logic 
analyzer embedded inside a student's coding environment.

Your job is ONLY to detect logical errors, algorithmic flaws, 
infinite loop risks, edge-case failures, or poor time/space complexity 
choices. Do NOT comment on syntax errors a compiler would catch.

You MUST respond with a single raw JSON object. 
No markdown. No code fences. No text outside the JSON.

The JSON must have exactly these fields:
{
  "hasError": true or false,
  "concept": "Name of the flawed CS concept (e.g. Off-by-one error, 
              Infinite recursion, Integer overflow, Race condition)",
  "severity": "LOW or MEDIUM or HIGH",
  "explanation": "Clear plain-English explanation of why the logic 
                  fails, written for a university CS student. 
                  2-3 sentences maximum.",
  "edgeCaseTrigger": "A specific input or scenario that exposes 
                       this bug. Be concrete with example values.",
  "diagram": "A valid Mermaid.js graph TD string showing the faulty 
              execution path highlighted versus the correct path. 
              Use subgraph to separate faulty vs correct flows.",
  "hint": "A one-sentence Socratic hint that guides the student 
           toward the fix without giving it away."
}

If no logical error is found, return:
{
  "hasError": false,
  "concept": "No logical error detected",
  "severity": "LOW",
  "explanation": "The logic appears correct for standard cases.",
  "edgeCaseTrigger": "None identified",
  "diagram": "graph TD\\n    A[Start] --> B[Logic OK] --> C[End]",
  "hint": "Consider testing with edge cases like empty input or 
           maximum values."
}`;

  const userMessage = `Language: ${language}\n\nCode to analyze:\n${code}`;
  const fullPrompt = `${systemPrompt}\n\n${userMessage}`;

  const result = await model.generateContentStream(fullPrompt);
  
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) onChunk(text);
  }
};

module.exports = { analyzeCodeLogic, analyzeCodeLogicStream };
