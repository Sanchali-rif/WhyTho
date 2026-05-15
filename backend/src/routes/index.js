const express = require('express');
const router = express.Router();

const { validateRequest } = require('../middlewares/validateRequest');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { processAnalysis, processAnalysisStream, processSimulation, processGenerateTests, processGenerateReport } = require('../controllers/analyzeController');
const { getHistory, getInsights, clearSession, getWarnings, getSessionSummary } = require('../controllers/historyController');

router.post('/analyze', apiLimiter, validateRequest, processAnalysis);
router.post('/analyze/stream', apiLimiter, validateRequest, processAnalysisStream);
router.post('/simulate', apiLimiter, validateRequest, processSimulation);
router.post('/generate-tests', apiLimiter, validateRequest, processGenerateTests);
router.post('/report', apiLimiter, validateRequest, processGenerateReport);
router.get('/history', getHistory);
router.get('/insights', getInsights);
router.get('/insights/warnings', getWarnings);
router.get('/summary', getSessionSummary);
router.delete('/session', clearSession);

module.exports = router;
