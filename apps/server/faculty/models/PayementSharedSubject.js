const mongoose = require("mongoose")

const paymentSharedSubjectSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  sharedSubjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SharedSubjectFaculty",
  },
  payementType: { type: String },
  rib: { type: String },
  files: [{ type: String }],
  status: { type: String, default: "pending", enum: ["pending", "paid"] },
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
})

const PayementSharedSubject = mongoose.model(
  "PayementSharedSubjectFaculty",
  paymentSharedSubjectSchema,
  "payementSharedSubjects"
)
module.exports = PayementSharedSubject
