const mongoose = require("mongoose")

const paymentSharedSubjectSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  sharedSubjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SharedSubject",
  },
  payementType: { type: String },
  rib: { type: String },
  files: [{ type: String }],
  status: { type: String, default: "pending", enum: ["pending", "paid"] },
})

const PayementSharedSubject = mongoose.model(
  "PayementSharedSubject",
  paymentSharedSubjectSchema,
  "payementSharedSubjects"
)
module.exports = PayementSharedSubject
