const mongoose = require("mongoose");

const financierSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Variable", "Fixed"],
      required: true,
    },
    titre: {
      type: String,
      required: true,
    },
    valeur: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
    },
  },
  { timestamps: true }
);

const Financier = mongoose.model("Financier", financierSchema);

module.exports = Financier;
