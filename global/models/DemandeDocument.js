const mongoose = require("mongoose");

const DemandeDocumentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "Révision de note",
        "Attestation de présence",
        "Attestation d'inscription",
        "Relever de notes",
        "Carte étudiant",
        "Attestation de réussite",
        "Réclamation",
        "Report d'inscription",
        "Demande de départ",
        "Événement",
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
    fichiers: [{ type: String }],
    reponse: {
      type: String,
    },
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
    isEventAdded : { type: Boolean, default : false },
    facilityId : { type: mongoose.Types.ObjectId, ref: 'Facility' }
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
