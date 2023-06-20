const mongoose = require('mongoose');



const specialitySchema  = new mongoose.Schema({
    name: { type: String },
    departmentId: { type: mongoose.Types.ObjectId, ref: "departement"},
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    classes:[{type: mongoose.Types.ObjectId, ref: "Classe"}],
    subjects:[{type: mongoose.Types.ObjectId, ref: "Subject"}]
});

module.exports = mongoose.model("speciality", specialitySchema, "specialities", { strict: false });