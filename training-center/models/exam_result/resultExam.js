const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  exam: { 
    type: mongoose.Types.ObjectId, 
    ref: 'ExamCenter', 
    required: true 
  },
  student: { 
    type: mongoose.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  score: { 
    type: Number, 
    required: true 
  },
  rate: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['pass', 'fail'], 
    default: 'pass' 
  },
});

module.exports = mongoose.model('ResultCenter', resultSchema, "resultsCenters", { strict: false });
