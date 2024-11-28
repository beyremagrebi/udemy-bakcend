const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const attendanceSchema = new Schema({
  mainPlaning:
   { type: Schema.Types.ObjectId, 
    ref: "MainPlannig",
    required:true
   },

  
  session: {
    type: Schema.Types.ObjectId,
    ref: 'SessionFaculty', 
    required: true
  },
  bloc: {
    type: Schema.Types.ObjectId,
    ref: 'BlocFaculty',
    required: true
  },
  salle: {
    type: Schema.Types.ObjectId,
    ref: 'SalleFaculty',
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
        type: String, 
        required: true, 
        // default: Date.now 
      },
      validate :  {
        type: String,
        enum: ['Valide', 'Non valide',""], 
        default: "" 
      },
    }
    
  ],
  
  
});

module.exports = mongoose.model('Attendance', attendanceSchema);
