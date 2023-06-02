const mongoose = require("mongoose");

const responsableSchema = new mongoose.Schema({
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String, unique: true },
  password: { type: String },
  type: { type: String, enum: ["BTOB", "BTOC"] },
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
});

const Responsable = mongoose.model(
  "Responsable",
  responsableSchema,
  "responsables",
  { strict: false }
);
module.exports = Responsable;
