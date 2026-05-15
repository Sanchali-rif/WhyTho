const mongoose = require('mongoose');

const analysisLogSchema = new mongoose.Schema({
  sessionId: {
    type: String
  },
  language: {
    type: String,
    required: true
  },
  codeSnippet: {
    type: String,
    set: (v) => v ? v.substring(0, 500) : v
  },
  conceptIdentified: {
    type: String
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH']
  },
  codeLength: {
    type: Number
  },
  platform: {
    type: String
  },
  timeComplexity: {
    type: String
  },
  spaceComplexity: {
    type: String
  },
  confidence: {
    type: Number
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AnalysisLog', analysisLogSchema);
