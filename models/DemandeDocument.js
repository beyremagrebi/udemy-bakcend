const mongoose = require("mongoose");

const DemandeDocumentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "Révision note",
        "Attestation de présence",
        "Attestation d'inscription",
        "Relever de note",
        "Carte etudiant",
        "Attestation de réussi",
        "Réclamation",
        "Repos d'inscription",
        "Demande de départ",
        "Evenement",
        "Autre",
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    evaluation: {
      type: String,
      enum: ["Valider", "Non valider"],
    },
    statut: {
      type: String,
      enum: ["A faire", "En cours", "Terminer"],
    },
    reponse: {
      type: String,
    },
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const DemandeDocument = mongoose.model(
  "DemandeDocument",
  DemandeDocumentSchema,
  "demandeDocuments",
  { strict: false }
);

module.exports = DemandeDocument;
