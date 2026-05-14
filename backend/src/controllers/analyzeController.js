const { analyzeCodeLogic } = require('../services/aiService');
const { trackAndGetInsights } = require('../services/conceptTracker');
const AnalysisLog = require('../models/AnalysisLog');

const processAnalysis = async (req, res, next) => {
  try {
    const { code, language } = req.body;
    const sessionId = req.body.sessionId || req.ip;
    const platform = req.body.platform || 'generic';

    const result = await analyzeCodeLogic(code, language);

    let insights = null;
    if (result.hasError) {
      insights = await trackAndGetInsights(sessionId, result.concept, result.severity, result.hasError);
    }

    AnalysisLog.create({
      sessionId,
      language,
      codeSnippet: code,
      conceptIdentified: result.concept,
      severity: result.severity,
      codeLength: code.length,
      platform
    }).catch(err => console.error('Error saving AnalysisLog:', err.message));

    return res.status(200).json({
      success: true,
      data: result,
      insights: insights || null
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { processAnalysis };
