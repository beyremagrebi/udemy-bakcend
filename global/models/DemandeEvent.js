/**
 * Event Model Mongoose Schema
 */

const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    image: {
      type: String,
    },
    nom: {
      type: String,
      required: true,
    },
    categorie: {
      type: String,
      enum: [
        "Événement artistique ou culturel",
        "Événement en ligne",
        "Événement sportif",
        "Club",
        "Conférence",
        "Sortie scolaire/d'étude",
        "Réunion parents",
        "Autre",
      ],
      required: true,
    },
    dateDebut: {
      type: String,
      required: true,
    },
    heureDebut: {
      type: String,
      required: true,
    },
    dateFin: {
      type: String,
    },
    heureFin: {
      type: String,
    },
    lieu: {
      type: String,
      enum: ["En présentiel", "En ligne"],
      required: true,
    },

    lieuPrecis: {
      type: String,
      required: function () {
        return this.attendanceMode === "En présentiel";
      },
    },

    capacite: {
      type: Number,
      required: function () {
        return this.attendanceMode === "En présentiel";
      },
    },
    lien: {
      type: String,
      required: function () {
        return this.attendanceMode === "En ligne";
      },
    },

    coOrganisateurs: [
      {
        type: String,
        default: [],
      },
    ],

    description: {
      type: String,
      required: true,
    },

    estGratuit: {
      type: Boolean,
    },

    prix: {
      type: Number,
      required: function () {
        return this.estGratuit === false;
      },
    },

    recurrenceEvent: {
      type: String,
      enum: ["Jamais", "Personnalisé"],
    },

    datesRecurrenceEvent: [
      {
        type: String,
        required: function () {
          return this.recurrenceEvent === "Personnalisé";
        },
        default: [],
      },
    ],

    statut: {
      type: String,
      enum: ["A faire", "En cours", "Terminer"],
      default: "A faire",
    },
    evaluation: {
      type: String,
      enum: ["Valider", "Non valider"],
    },
    descriptionDemande: {
      type: String,
    },
    creerPar: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    nbParticipant: {
      type: Number,
      default: 0,
    },
    participantsId: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
      },
    ],
    facilityId : { type: mongoose.Types.ObjectId, ref: 'Facility' }
  },
  { timestamps: true }
);

const DemandeEvent = mongoose.model("DemandeEvent", eventSchema);

module.exports = DemandeEvent;
