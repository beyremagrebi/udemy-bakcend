const { model, Schema, Types } = require("mongoose");

// Define a Mongoose schema for representing sessions
const sessionSchema = new Schema({
  // Duration of the session in minutes
  duree: { type: Number, required: true },

  // Day of the week for the session, with enum validation
  day: {
    type: String,
    // enum: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    required: true,
  },

  // Start time of the session
  startTime: { type: String, required: true },

  // End time of the session
  endTime: { type: String, required: true },

  // Reference to the associated class for the session
  classe: { type: Types.ObjectId, ref: "Classe" },

  // Array of classes associated with the session
  classes: [{ type: Types.ObjectId, ref: "Classe" }],

  // Indicates if the session is common for multiple classes
  common: { type: Boolean, default: false },

  // Week type for the session (e.g., "toute", "semaine a", "semaine b")
  week: { type: String, enum: ["toute", "semaine a", "semaine b"] },

  // Indicates if the session is scheduled by group
  isByGroup: { type: Boolean, default: false },

  // Array of groups with associated details
  groups: [
    {
      _id: false,
      // Details for the first group
      groupOne: {
        _id: false,
        subject: { type: Types.ObjectId, ref: "Subject" },
        subjectType: { type: String, enum: ["TD", "Cours", "TP", "CI"] },
        salleType: { type: String, enum: ["Presentiel", "En ligne"] },
        salle: { type: Types.ObjectId, ref: "Salle" },
        salleLink: { type: String },
        instructor: { type: Types.ObjectId, ref: "User" }
      },

      // Details for the second group
      groupTwo: {
        _id: false,
        subject: { type: Types.ObjectId, ref: "Subject" },
        subjectType: { type: String, enum: ["TD", "Cours", "TP", "CI"] },
        salleType: { type: String, enum: ["Presentiel", "En ligne"] },
        salle: { type: Types.ObjectId, ref: "Salle" },
        salleLink: { type: String },
        instructor: { type: Types.ObjectId, ref: "User" }
      }
    }
  ],

  // Reference to the associated subject for the session
  subject: { type: Types.ObjectId, ref: "Subject" },

  // Type of the subject session (e.g., "TD", "Cour", "TP", "CI")
  subjectType: { type: String, enum: ["TD", "Cours", "TP", "CI"] },

  // Type of the session location (e.g., "Presentiel", "En ligne")
  salleType: { type: String, enum: ["Presentiel", "En ligne"] },

  // Reference to the associated location for the session
  salle: { type: Types.ObjectId, ref: "Salle" },

  // Link for the online session, applicable if salleType is "En ligne"
  salleLink: { type: String },

  // Reference to the instructor for the session
  instructor: { type: Types.ObjectId, ref: "User" },

  // Reference to the Planing for the session
  planing: { type: Types.ObjectId, ref: "Planing" }
});

// Create a Mongoose model for the Session schema
const Session = model("Session", sessionSchema, "sessions", { strict: false });

module.exports = Session;
