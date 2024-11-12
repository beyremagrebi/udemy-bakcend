const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  exam: { 
    type: mongoose.Types.ObjectId, 
    ref: 'ExamFaculty', 
    required: true 
  },
  student: { 
    type: mongoose.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  file: { 
    type: String,
    required: true 
  },
  responseNumber: {
    type: String,
  },
}, { timestamps: true });


responseSchema.pre('save', async function (next) {
  const response = this;
  if (response.isNew && !response.responseNumber) {
    try {
      const count = await mongoose.model('ResponseExamFaculty').countDocuments({ exam: response.exam });
      response.responseNumber = 'EX' + String(count + 1).padStart(6, '0');
    } catch (error) {
      return next(error);
    }
  }

  next();
});

module.exports = mongoose.model('ResponseExamFaculty', responseSchema, 'responsesExamsFaculties',{ strict: false });
