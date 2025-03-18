const mongoose = require("mongoose")

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  coefficient: { type: Number, default: 1 },
  credit: { type: Number },
  categorie: { type: String, enum: ["Matiere", "PFE", "PFA", "Stage", "PI"] },
  icon: { type: Number }, // Material icon / EXP : 0xe55a
  color: { type: String }, // HTML Color code / EXP : AABBCC
  // parent: { type: String, enum: [
  //   // STEM (Science, Technology, Engineering, Mathematics)
  //   "IT",
  //   "COMPUTER_SCIENCE",
  //   "MATHEMATICS",
  //   "PHYSICS",
  //   "CHEMISTRY",
  //   "BIOLOGY",
  //   "ENGINEERING",
  //   "ROBOTICS",
  //   "DATA_SCIENCE",
  //   "ARTIFICIAL_INTELLIGENCE",
  //   "ASTRONOMY",

  //   // Humanities
  //   "HISTORY",
  //   "GEOGRAPHY",
  //   "PHILOSOPHY",
  //   "SOCIOLOGY",
  //   "ANTHROPOLOGY",
  //   "POLITICAL_SCIENCE",
  //   "PSYCHOLOGY",
  //   "LINGUISTICS",
  //   "LITERATURE",
  //   "RELIGION",

  //   // Languages
  //   "ENGLISH",
  //   "FRENCH",
  //   "SPANISH",
  //   "GERMAN",
  //   "ARABIC",
  //   "MANDARIN",
  //   "JAPANESE",
  //   "LATIN",
  //   "SIGN_LANGUAGE",

  //   // Arts and Design
  //   "VISUAL_ARTS",
  //   "PERFORMING_ARTS",
  //   "MUSIC",
  //   "THEATER",
  //   "FILM_STUDIES",
  //   "GRAPHIC_DESIGN",
  //   "FASHION_DESIGN",
  //   "ARCHITECTURE",

  //   // Business and Economics
  //   "ECONOMICS",
  //   "FINANCE",
  //   "MANAGEMENT",
  //   "MARKETING",
  //   "ACCOUNTING",
  //   "ENTREPRENEURSHIP",

  //   // Health Sciences
  //   "MEDICINE",
  //   "NURSING",
  //   "PHARMACY",
  //   "PUBLIC_HEALTH",
  //   "DENTISTRY",
  //   "NUTRITION",
  //   "KINESIOLOGY",

  //   // Social Sciences
  //   "LAW",
  //   "CRIMINOLOGY",
  //   "INTERNATIONAL_RELATIONS",
  //   "GENDER_STUDIES",
  //   "CULTURAL_STUDIES",

  //   // Interdisciplinary and Specialized Fields
  //   "ENVIRONMENTAL_SCIENCE",
  //   "SUSTAINABILITY",
  //   "EDUCATION",
  //   "SPORTS_SCIENCE",
  //   "ETHICS",
  //   "MEDIA_STUDIES",

  //   // Miscellaneous
  //   "ART",
  //   "TECHNOLOGY",
  //   "SCIENCE",
  //   "OTHER" // Optional for extensibility
  // ], },
  // Relations
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  types: [{ type: mongoose.Types.ObjectId, ref: "SubjectType" }],
  module: { type: mongoose.Types.ObjectId, ref: "Module" },
  formule: { type: mongoose.Types.ObjectId, ref: "FormuleFaculty" },
  instructor: { type: mongoose.Types.ObjectId, ref: "User" },
})

const Subject = mongoose.model(
  "SubjectFaculty",
  subjectSchema,
  "subjectFaculties",
  { strict: false },
)

module.exports = Subject


