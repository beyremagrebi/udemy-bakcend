const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title:{
    type:String
  },
  description:{
    type:String
  },
  subject: { type: mongoose.Types.ObjectId, ref: 'SubjectCenter', required: true },
  classe: { type: mongoose.Types.ObjectId, ref: 'ClasseCenter', required: true },
  creator: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
  examType: {
    type: String,
    enum: ['quiz', 'file'],
    required: true
  },
  quiz: {
    type: mongoose.Types.ObjectId,
    ref: 'QuizCenter',
  },
  examMaterials: [
    {
      _id:false,
      displayName: { type: String },
      fileName: { type: String },
    },
  ],
  response_exam:[
    { type: mongoose.Types.ObjectId, ref: 'ResponseExamCenter'}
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


module.exports = mongoose.model('ExamCenter', examSchema,"examsCenters",{ strict: false });
