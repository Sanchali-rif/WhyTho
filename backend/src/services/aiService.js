const { model } = require('../config/ai');

// Strip markdown code fences that Gemini sometimes wraps around JSON
const sanitizeJson = (raw) => {
  let s = raw.trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  return s;
};

const buildUserMessage = (code, language) => {
  let context = `Language: ${language}\n\nCode to analyze:\n${code}`;
  const langLower = language.toLowerCase();
  
  if (['javascript', 'typescript'].includes(langLower)) {
    context += "\n\nNote: Check for closure bugs, async/await misuse, prototype chain errors, and type coercion issues common in JS.";
  } else if (langLower === 'python') {
    context += "\n\nNote: Check for mutable default arguments, generator exhaustion, off-by-one in range(), and indentation logic bugs.";
  } else if (['java', 'c++', 'c'].includes(langLower)) {
    context += "\n\nNote: Check for memory leaks, null pointer dereferences, integer overflow, and off-by-one in array access.";
  }
  
  return context;
};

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
           toward the fix without giving it away.",
  "timeComplexity": "Big-O time complexity of this code (e.g. O(n²), O(n log n), O(1)). If no error, give the actual complexity.",
  "spaceComplexity": "Big-O space complexity (e.g. O(n), O(1)).",
  "confidence": "Integer 0-100. How confident are you there is a real logical error here. 0 = no error, 100 = definite critical bug."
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
           maximum values.",
  "timeComplexity": "Actual time complexity of the provided code",
  "spaceComplexity": "Actual space complexity of the provided code",
  "confidence": 0
}`;

  const userMessage = buildUserMessage(code, language);
  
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
        return JSON.parse(sanitizeJson(rawString));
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
           toward the fix without giving it away.",
  "timeComplexity": "Big-O time complexity of this code (e.g. O(n²), O(n log n), O(1)). If no error, give the actual complexity.",
  "spaceComplexity": "Big-O space complexity (e.g. O(n), O(1)).",
  "confidence": "Integer 0-100. How confident are you there is a real logical error here. 0 = no error, 100 = definite critical bug."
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
           maximum values.",
  "timeComplexity": "Actual time complexity of the provided code",
  "spaceComplexity": "Actual space complexity of the provided code",
  "confidence": 0
}`;

  const userMessage = buildUserMessage(code, language);
  const fullPrompt = `${systemPrompt}\n\n${userMessage}`;

  const result = await model.generateContentStream(fullPrompt);
  
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) onChunk(text);
  }
};

const simulateCodeExecution = async (code, language) => {
  const systemPrompt = `Simulate the execution of this code for a typical input that 
exposes the logic error. Trace every variable at every meaningful 
step. Mark the exact step where the bug manifests with a note 
explaining what goes wrong. Return only valid JSON.

Return this JSON structure:
{
  "steps": [
    {
      "line": 2,
      "operation": "Initialize i = 0",
      "variables": { "i": 0, "arr.length": 5 },
      "note": null
    },
    {
      "line": 2,
      "operation": "Check loop condition: i <= arr.length",
      "variables": { "i": 5, "arr.length": 5 },
      "note": "Bug: i equals arr.length, accessing arr[5] which is undefined"
    }
  ],
  "bugStep": 3,
  "summary": "The loop runs one iteration too many"
}`;

  const userMessage = buildUserMessage(code, language);
  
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
        return JSON.parse(sanitizeJson(rawString));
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

const generateTestCases = async (code, language, concept, edgeCaseTrigger) => {
  const systemPrompt = `You are an elite Computer Science Professor and QA Engineer.

Given the student's code and an identified logic error concept, generate test cases to help them verify their logic.
Mark exposesTheBug: true on any test that would cause the identified logic error to trigger.

Return this JSON format:
{
  "testCases": [
    {
      "description": "Empty array input",
      "input": "arr = [], target = 5",
      "expectedOutput": "-1",
      "exposesTheBug": false
    },
    {
      "description": "Target not in array (triggers off-by-one)",
      "input": "arr = [1, 2, 3], target = 99",
      "expectedOutput": "-1",
      "exposesTheBug": true
    }
  ]
}

Return ONLY valid JSON.`;

  const userMessage = `Language: ${language}\nConcept: ${concept}\nEdge Case Trigger: ${edgeCaseTrigger}\n\nCode:\n${code}`;
  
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
        return JSON.parse(sanitizeJson(rawString));
      } catch (parseError) {
        throw new Error("AI returned malformed JSON — generate tests failed");
      }
    } catch (error) {
      console.log(`Gemini generate tests attempt ${attempts} failed, retrying...`);
      
      if (attempts === maxAttempts) {
        throw error;
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};

const generateDetailedReport = async (code, language, analysisResult) => {
  const systemPrompt = `You are an elite Computer Science Professor writing a detailed code review report for a university student.

Write a comprehensive, structured Markdown report for the code provided. The report should feel authoritative but educational — like a professor's written feedback on an assignment.

The report MUST include these sections in order:
# Code Analysis Report

## Executive Summary
One paragraph summarising the overall quality and the key issue found.

## Logic Error Analysis
Detailed explanation of the bug, why it happens, and what goes wrong at runtime. Use code examples inline.

## Root Cause
The underlying CS concept that caused this bug and why students commonly make this mistake.

## Time & Space Complexity
Analyze the actual complexity of this code with Big-O notation and explain it.

## Step-by-Step Fix
Numbered steps showing exactly how to fix the issue. Include corrected code snippets.

## Prevention Strategies
3-5 bullet points on how to avoid this class of bug in future.

## Test Cases to Validate Fix
A short table with 3-4 test cases (Input | Expected Output | Tests What) showing how to verify the fix works.

## Professor's Note
A one-paragraph closing note in an encouraging but rigorous tone about what this bug teaches and what to study next.

Write proper Markdown. Use code blocks with language tags. Do NOT add extra commentary outside the report structure.`;

  const userMessage = `Language: ${language}

Code:
\`\`\`${language}
${code}
\`\`\`

Analysis Result:
- Concept: ${analysisResult?.concept || 'Unknown'}
- Severity: ${analysisResult?.severity || 'MEDIUM'}
- Explanation: ${analysisResult?.explanation || 'No explanation available'}
- Edge Case Trigger: ${analysisResult?.edgeCaseTrigger || 'Unknown'}
- Time Complexity: ${analysisResult?.timeComplexity || 'Unknown'}
- Space Complexity: ${analysisResult?.spaceComplexity || 'Unknown'}
- Hint: ${analysisResult?.hint || 'None'}`;

  const fullPrompt = `${systemPrompt}\n\n${userMessage}`;

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini request timed out")), 15000)
      );

      const response = await Promise.race([
        model.generateContent(fullPrompt),
        timeoutPromise
      ]);

      return response.response.text();
    } catch (error) {
      console.log(`Gemini report attempt ${attempts} failed, retrying...`);
      if (attempts === maxAttempts) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};

module.exports = { analyzeCodeLogic, analyzeCodeLogicStream, simulateCodeExecution, generateTestCases, generateDetailedReport };
