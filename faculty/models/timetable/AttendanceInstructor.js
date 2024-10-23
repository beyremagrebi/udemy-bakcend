const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const attendanceSchema = new Schema({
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
  status: [
    {
      presence: {
        type: String,
        enum: ['Present', 'Absent','Absent Justifié','Neutre'], 
        default: 'Neutre' 
      },
      exactTime: {
        type: Date, 
        required: true, 
        default: Date.now 
      },
      validate :  {
        type: String,
        enum: ['valide', 'Non valide',""], 
        default: "" 
      },
    }
    
  ],
  
  
});

module.exports = mongoose.model('Attendance', attendanceSchema);
