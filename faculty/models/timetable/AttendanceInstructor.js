const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const attendanceSchema = new Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  instructor: {
    type: Schema.Types.ObjectId,
    ref: 'Instructor', 
    required: true
  },
  session: {
    type: Schema.Types.ObjectId,
    ref: 'Session', 
    required: true
  },
  bloc: {
    type: Schema.Types.ObjectId,
    ref: 'Bloc',
    required: true
  },
  salle: {
    type: Schema.Types.ObjectId,
    ref: 'Salle',
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Neutre'], 
    default: 'Neutre' 
  }
  
});

module.exports = mongoose.model('Attendance', attendanceSchema);
