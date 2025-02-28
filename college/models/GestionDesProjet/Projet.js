const mongoose = require("mongoose");

const gestionProjetSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, unique: true },
    description : {type : String},
    responsable: { type: String, required: true },
    tachesId: [
      {
        type: mongoose.Types.ObjectId,
        ref: "TacheFaculty"
      },
    ],
    collaborateursEmail: [
        {
          type: String,
        },
      ],

    nbCollaborateurs: {
      type: Number,
    },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

  },
  { timestamps: true }
);

// // Middleware to update nbCollaborateurs before saving
// gestionProjetSchema.pre('save', function(next) {
//     this.nbCollaborateurs = this.collaborateursEmail.length + 1;
//     next();
//   });

const Projet = mongoose.model("GestionProjetFaculty", gestionProjetSchema, "GestionProjetFaculties", { strict: false });
module.exports = Projet;
