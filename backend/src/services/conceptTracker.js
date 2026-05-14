const ConceptTracker = require('../models/ConceptTracker');

const trackAndGetInsights = async (sessionId, concept, severity, hasError) => {
  if (hasError === false || concept === 'No logical error detected') {
    return null;
  }

  await ConceptTracker.incrementOrCreate(sessionId, concept, severity);

  const concepts = await ConceptTracker.find({ sessionId }).sort({ count: -1 });

  const persistentGaps = concepts.map(doc => ({
    concept: doc.concept,
    count: doc.count,
    severity: doc.severity
  }));

  const totalErrorsThisSession = concepts.reduce((acc, curr) => acc + curr.count, 0);
  const mostFrequent = concepts.length > 0 ? concepts[0].concept : null;

  return {
    persistentGaps,
    totalErrorsThisSession,
    mostFrequent
  };
};

const clearSession = async (sessionId) => {
  await ConceptTracker.deleteMany({ sessionId });
};

module.exports = {
  trackAndGetInsights,
  clearSession
};
