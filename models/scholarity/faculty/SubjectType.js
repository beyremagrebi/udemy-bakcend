const mongoose = require("mongoose");

const SubjectTypeSchema = mongoose.Schema({
  type: {
    type: String,
    enum: ["Cours", "TP", "TD", "Mini Projet", "PFE", "PFA", "Stage", "PI"],
  },
  duration: { type: Number, required: true },
  volumeHoraire: { type: Number, required: true },
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleFaculty" }],
  profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  subject: {
    type: mongoose.Types.ObjectId,
    ref: "SubjectFaculty",
    required: true,
  },
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
});

module.exports = mongoose.model(
  "SubjectType",
  SubjectTypeSchema,
  "SubjectType",
  {
    strict: false,
  }
);

SubjectTypeSchema.pre(
  "deleteOne",
  { document: true, query: false },
  async function (next) {
    try {
      await mongoose.model("User").deleteMany({ subject: this._id });
      next();
    } catch (error) {
      console.error(error);
      next(error);
    }
  }
);

SubjectTypeSchema.pre(
  "deleteMany",
  { document: false, query: true },
  async function (next) {
    try {
      // Retrieve the IDs of subjects that are being deleted
      const deletedSubjects = await this.model.find(this.getQuery(), "_id");

      // Extract the IDs from the retrieved subjects
      const subjectIds = deletedSubjects.map((subject) => subject._id);

      // Find and delete related User documents
      await mongoose.model("User").deleteMany({ subject: { $in: subjectIds } });

      next();
    } catch (error) {
      console.error(error);
      next(error);
    }
  }
);
