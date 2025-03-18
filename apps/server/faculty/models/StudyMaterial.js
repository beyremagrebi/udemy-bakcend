const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the StudyMaterial schema
const studyMaterialSchema = new Schema({
  fileName: { type: String, required: false },
  fileThumbnail: { type: String, required: false },
  fileUrl: { type: String, required: false },
  fileExtension: { type: String, required: false },
  studyMaterialType: { type: Number, enum: [1, 2, 3, 4], default: 4 } // Default to 'Other'
});

// Define the StudyMaterial model
const StudyMaterial = mongoose.model('StudyMaterial', studyMaterialSchema);

module.exports = StudyMaterial;
