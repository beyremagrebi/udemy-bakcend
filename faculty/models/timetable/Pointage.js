const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const pointageSchema = new Schema(
  {
    instructor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    arrivalTime: {
      type: String,
    },
    pauseTime: {
      type: String,
    },
    endTime: {
      type: String,
    },
    totalTime : {
        type:String
     },
    validation: {
      type: String,
      enum : ['Valide','Non valide'],
      default: 'Neutre',
    }
 
  },
  { timestamps: true }
);

const Pointage = mongoose.model('PointageFaculty', pointageSchema, 'PointageFaculty');
module.exports = Pointage;
