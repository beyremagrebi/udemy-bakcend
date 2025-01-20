const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title:{
    type:String
  },
  description:{
    type:String
  },
  subject: { type: mongoose.Types.ObjectId, ref: 'SubjectFaculty', required: true },
  classe: { type: mongoose.Types.ObjectId, ref: 'ClasseFaculty', required: true },
  creator: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
  examType: {
    type: String,
    enum: ['quiz', 'file'],
    required: true
  },
  quiz: {
    type: mongoose.Types.ObjectId,
    ref: 'QuizFaculty',
  },
  examMaterials: [
    {
      _id:false,
      displayName: { type: String },
      fileName: { type: String },
    },
  ],
  response_exam:[
    { type: mongoose.Types.ObjectId, ref: 'ResponseExamFaculty'}
  ],
  date: {
    type: Date,
    required: true,
    validate: {
      validator: function(value) {
        return value > Date.now();
      },
      message: 'The date must be in the future.'
    }
  }
},{ timestamps: true });

module.exports = mongoose.model('ExamFaculty', examSchema,"examsFaculties",{ strict: false });
