const { analyzeCodeLogic, analyzeCodeLogicStream, simulateCodeExecution, generateTestCases, generateDetailedReport } = require('../services/aiService');
const { trackAndGetInsights } = require('../services/conceptTracker');
const AnalysisLog = require('../models/AnalysisLog');

const processAnalysis = async (req, res, next) => {
  try {
    const { code, language } = req.body;
    const sessionId = req.body.sessionId || req.ip;
    const platform = req.body.platform || 'generic';

    const result = await analyzeCodeLogic(code, language);

    let insights = null;
    let warningTriggered = false;
    if (result.hasError) {
      insights = await trackAndGetInsights(sessionId, result.concept, result.severity, result.hasError);
      if (insights && insights.persistentGaps && insights.persistentGaps.some(g => g.count >= 3)) {
        warningTriggered = true;
      }
    }

    AnalysisLog.create({
      sessionId,
      language,
      codeSnippet: code,
      conceptIdentified: result.concept,
      severity: result.severity,
      codeLength: code.length,
      platform,
      timeComplexity: result.timeComplexity,
      spaceComplexity: result.spaceComplexity,
      confidence: result.confidence
    }).catch(err => console.error('Error saving AnalysisLog:', err.message));

    return res.status(200).json({
      success: true,
      data: result,
      insights: insights || null,
      warningTriggered
    });
  } catch (error) {
    next(error);
  }
};

const processAnalysisStream = async (req, res, next) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    const { code, language } = req.body;
    const sessionId = req.body.sessionId || req.ip;
    const platform = req.body.platform || 'generic';

    let fullText = '';
    
    await analyzeCodeLogicStream(code, language, (text) => {
      fullText += text;
      res.write('data: ' + JSON.stringify({ chunk: text }) + '\n\n');
    });

    let result;
    try {
      result = JSON.parse(fullText);
    } catch (parseError) {
      throw new Error("AI returned malformed JSON — analysis failed");
    }

    let insights = null;
    let warningTriggered = false;
    if (result.hasError) {
      insights = await trackAndGetInsights(sessionId, result.concept, result.severity, result.hasError);
      if (insights && insights.persistentGaps && insights.persistentGaps.some(g => g.count >= 3)) {
        warningTriggered = true;
      }
    }

    AnalysisLog.create({
      sessionId,
      language,
      codeSnippet: code,
      conceptIdentified: result.concept,
      severity: result.severity,
      codeLength: code.length,
      platform,
      timeComplexity: result.timeComplexity,
      spaceComplexity: result.spaceComplexity,
      confidence: result.confidence
    }).catch(err => console.error('Error saving AnalysisLog:', err.message));

    res.write('data: ' + JSON.stringify({ done: true, insights, warningTriggered }) + '\n\n');
    res.end();
  } catch (error) {
    res.write('data: ' + JSON.stringify({ error: error.message }) + '\n\n');
    res.end();
  }
};

const processSimulation = async (req, res, next) => {
  try {
    const { code, language } = req.body;
    const sessionId = req.body.sessionId || req.ip;

    const result = await simulateCodeExecution(code, language);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const processGenerateTests = async (req, res, next) => {
  try {
    const { code, language, concept, edgeCaseTrigger } = req.body;

    const result = await generateTestCases(code, language, concept, edgeCaseTrigger);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const processGenerateReport = async (req, res, next) => {
  try {
    const { code, language, analysisResult } = req.body;
    const report = await generateDetailedReport(code, language, analysisResult);
    return res.status(200).json({ success: true, data: { report } });
  } catch (error) {
    next(error);
  }
};

module.exports = { processAnalysis, processAnalysisStream, processSimulation, processGenerateTests, processGenerateReport };
