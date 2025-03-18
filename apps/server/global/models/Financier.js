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
    creerPar:{
      type : mongoose.Types.ObjectId,
      ref: "User",
    }
  },
  { timestamps: true }
);


const Financier = mongoose.model("financier", financierSchema);


module.exports = Financier;
