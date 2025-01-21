const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  response: { 
    type: mongoose.Types.ObjectId, 
    ref: 'assignmentResponseCenter', 
    required: true 
  },
  student: { 
    type: mongoose.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  instructor: { 
    type: mongoose.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  note: { 
    type: Number, 
    required: true,
    min: 0 
  },
  
  feedback: { 
    type: String 
  },
}, { timestamps: true });

module.exports = mongoose.model('assignmentResultCenter', resultSchema, 'assignment_results_centers',{ strict: false });
