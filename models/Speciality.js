const mongoose = require('mongoose');



const specialitySchema  = new mongoose.Schema({
    name: { type: String },
    departmentId: { type: mongoose.Types.ObjectId, ref: "departement"},
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});

module.exports = mongoose.model("speciality", specialitySchema, "specialities", { strict: false });