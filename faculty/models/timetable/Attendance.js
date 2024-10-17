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
    ref: 'Instructor', // Assuming you have an Instructor model
    required: true
  },
  session: {
    type: Schema.Types.ObjectId,
    ref: 'Session', // Referencing the session from the timetable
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
    enum: ['Present', 'Absent', 'Neutre'], // Three possible values for attendance
    default: 'Neutre' // Default to Neutre until the attendance is updated
  }
});

module.exports = mongoose.model('Attendance', attendanceSchema);
