const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  assignment: { 
    type: mongoose.Types.ObjectId, 
    ref: 'assignmentFaculty', 
    required: true 
  },
  student: { 
    type: mongoose.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  responseMaterials: [
    {
      _id:false,
      displayName: { type: String },
      fileName: { type: String },
    },
  ],
  responseNumber: {
    type: String,
  },
  result:{
    type: mongoose.Types.ObjectId, 
    ref: 'assignmentResultFaculty',
  },
  date:{
    type:Date,
    required:true,
  }
}, { timestamps: true });


responseSchema.pre('save', async function (next) {
  const response = this;
  if (response.isNew && !response.responseNumber) {
    try {
      const count = await mongoose.model('assignmentResponseFaculty').countDocuments({ exam: response.exam });
      response.responseNumber = 'EX' + String(count + 1).padStart(6, '0');
    } catch (error) {
      return next(error);
    }
  }

  next();
});
module.exports = mongoose.model('assignmentResponseFaculty', responseSchema, 'assignment_responses_faculties', { strict: false });
