const AnalysisLog = require('../models/AnalysisLog');
const ConceptTracker = require('../models/ConceptTracker');
const { clearSession: clearConceptTrackerSession } = require('../services/conceptTracker');

const getHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.query;
    
    let query = {};
    if (sessionId) {
      query.sessionId = sessionId;
    }

    const logs = await AnalysisLog.find(query)
      .sort({ timestamp: -1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

const getInsights = async (req, res, next) => {
  try {
    const { sessionId } = req.query;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId query parameter is required'
      });
    }

    const concepts = await ConceptTracker.find({ sessionId }).sort({ count: -1 });
    const totalErrors = concepts.reduce((acc, curr) => acc + curr.count, 0);

    return res.status(200).json({
      success: true,
      data: concepts,
      totalErrors
    });
  } catch (error) {
    next(error);
  }
};

const clearSession = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId body parameter is required'
      });
    }

    await clearConceptTrackerSession(sessionId);

    return res.status(200).json({
      success: true,
      message: 'Session cleared'
    });
  } catch (error) {
    next(error);
  }
};

const getWarnings = async (req, res, next) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId query parameter is required'
      });
    }

    const concepts = await ConceptTracker.find({ sessionId, count: { $gte: 3 } }).sort({ count: -1 });

    const warnings = concepts.map(c => ({
      concept: c.concept,
      count: c.count,
      severity: c.severity,
      message: `You have repeated this error ${c.count} times this session. This suggests a gap in understanding of ${c.concept}.`
    }));

    return res.status(200).json({
      success: true,
      hasWarnings: warnings.length > 0,
      warnings
    });
  } catch (error) {
    next(error);
  }
};

const getSessionSummary = async (req, res, next) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId query parameter is required'
      });
    }

    const [logs, topWeakConcepts] = await Promise.all([
      AnalysisLog.find({ sessionId }),
      ConceptTracker.find({ sessionId }).sort({ count: -1 }).limit(3)
    ]);

    const totalAnalyses = logs.length;
    const realErrors = logs.filter(log => log.confidence > 50);
    const totalErrors = realErrors.length;
    const errorRate = totalAnalyses > 0 ? Math.round((totalErrors / totalAnalyses) * 100) : 0;
    
    const confidenceSum = realErrors.reduce((sum, log) => sum + (log.confidence || 0), 0);
    const avgConfidence = totalErrors > 0 ? Math.round(confidenceSum / totalErrors) : 0;

    const languagesUsed = [...new Set(logs.map(log => log.language))];
    const mostSevere = logs.filter(log => log.severity === 'HIGH').length;

    return res.status(200).json({
      success: true,
      sessionId,
      summary: {
        totalAnalyses,
        totalErrors,
        errorRate,
        avgConfidence,
        topWeakConcepts,
        languagesUsed,
        mostSevere
      },
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHistory,
  getInsights,
  clearSession,
  getWarnings,
  getSessionSummary
};
