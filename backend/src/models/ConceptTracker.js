const mongoose = require('mongoose');

const conceptTrackerSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true
  },
  concept: {
    type: String,
    required: true
  },
  count: {
    type: Number,
    default: 1
  },
  severity: {
    type: String
  },
  lastSeen: {
    type: Date,
    default: Date.now
  }
});

conceptTrackerSchema.statics.incrementOrCreate = async function(sessionId, concept, severity) {
  return this.findOneAndUpdate(
    { sessionId, concept },
    {
      $inc: { count: 1 },
      $set: { severity, lastSeen: Date.now() }
    },
    { upsert: true, new: true }
  );
};

module.exports = mongoose.model('ConceptTracker', conceptTrackerSchema);
