const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  commentaire: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const taskSchema = new mongoose.Schema(
  {
    tacheNum : {type:String , require : true},
    nom: { type: String, required: true },
    description: { type: String, required: true },
    observateurs: [
      {
        type: String,
      },
    ],
    responsable: {
      type: String,
      required: true,
    //   Admin et Editor 
    },

    // evaluation: {
    //   type: String,
    //   enum: ["Aucune", "Positive", "Négative"],
    //   default: "Aucune",
    // },
    fichiers: [{ type: String }],
    dateLimite: { type: String, required: true, trim: true },
    rappel: [{ type: String }],
    statut: {
      type: String,
      enum: ["A faire", "En cours", "Terminer"],
      default: "A faire",
    },

    priorite: {
      type: String,
      enum: ["Haute", "Moyenne", "Faible"],
      default: "Haute",
    },

    commentaires: [
      commentSchema
    ],
    createdAt: { type: Date, default: Date.now },

    creerPar:{
      type : mongoose.Types.ObjectId,
      ref: "User",
    },

    projectId: { 
      type: mongoose.Types.ObjectId,
      ref: "GestionProjetCenterFormation",
      required: true,
    }, 
  },
  { timestamps: true }
);

const Tache = mongoose.model("TacheCenterFormation", taskSchema, "tacheCenterFormations", { strict: false });
module.exports = Tache;
