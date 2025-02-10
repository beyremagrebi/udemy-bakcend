const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title:{
    type:String
  },
  description:{
    type:String
  },
  subject: { type: mongoose.Types.ObjectId, ref: 'SubjectFaculty', required: true },
  classe: { type: mongoose.Types.ObjectId, ref: 'ClasseFaculty', required: true },
  creator: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
  assignmentType: {
    type: String,
    enum: ['quiz', 'file'],
    required: true
  },
  quiz: {
    type: mongoose.Types.ObjectId,
    ref: 'QuizFaculty',
  },
  assignmentMaterials: [
    {
      _id:false,
      displayName: { type: String },
      fileName: { type: String },
    },
  ],
  response_assignment:[
    { type: mongoose.Types.ObjectId, ref: 'assignmentResponseFaculty'}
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

module.exports = mongoose.model('assignmentFaculty', assignmentSchema,"assignments_faculties",{ strict: false });
