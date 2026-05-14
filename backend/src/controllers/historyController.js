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

module.exports = {
  getHistory,
  getInsights,
  clearSession
};
