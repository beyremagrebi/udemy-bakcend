const mongoose = require("mongoose");

const parametreDadmissionSchema = new mongoose.Schema({
  name: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  type: { type: String, enum: ["mention", "admission"] },
  min: { type: Number },
  max: { type: Number },
});

const ParametreDadmission = mongoose.model("ParametreDadmission", parametreDadmissionSchema, "parametredadmissions", { strict: false });
module.exports = ParametreDadmission;
