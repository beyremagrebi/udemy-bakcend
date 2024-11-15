const { Schema, model, default: mongoose } = require("mongoose")
 
const schema = new Schema({
   
  ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},
  config: { type: Schema.Types.ObjectId, ref: "TimetableConfigFaculty" },
  TimeTables : [{
    type: Schema.Types.ObjectId, ref :"TimetableFaculty"
}],
DateDebut : { type: Date, required: true },
DateFin : { type: Date, required: true },
validate :  {
    type: Boolean,
      default : false 
  },
revious:[{type:mongoose.Schema.Types.ObjectId, ref:"Reviou"}],
vote : {type:Number},
type:{type:String, enum:["auto", "manuelle"]}
})

const MainPlannig = model("MainPlannig", schema, "f-main-Plannig")

module.exports = MainPlannig
