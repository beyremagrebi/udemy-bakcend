const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const pointageConfigSchema = new Schema(
  {
    maxPauseDuration: {
      type: String,
      required: true,
    },
    maxTotalPauseTime: {
      type: String,
      required: true,
    },
    maxWorkHours: {
      type: String,
      required: true,
    },
    validate :  {
      type: String,
      enum: ['Valide', 'Non valide'],
      default: 'Non valide'
    },
    ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},
    PointageID : [{type:Schema.Types.ObjectId , ref : "PointageCollege"}],
  },
  { timestamps: true, collection: "PointageConfigCollege" }
);

const PointageConfig = mongoose.model("PointageConfigCollege", pointageConfigSchema);
module.exports = PointageConfig;
