const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const pointageConfigSchema = new Schema(
  {
    maxPauseDuration: { // Maximum allowed pause duration (e.g., in minutes or hours)
      type: String,
      required: true,
    },
    maxTotalPauseTime: { // Total pause time allowed in a day
      type: String,
      required: true,
    },
    maxWorkHours: { // Total work hours allowed in a day
      type: String,
      required: true,
    },
    ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},

  },
  { timestamps: true, collection: "PointageConfigFaculty" }
);

const PointageConfig = mongoose.model("PointageConfigFaculty", pointageConfigSchema);
module.exports = PointageConfig;
