const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');



const specialitySchema  = new mongoose.Schema({
    name: { type: String,required:true, maxlength:50 },
    code:{type:String,unique:true, default:uuidv4},
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    //sous-periode
    sousPeriodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SousPeriode' }],
    //parcours
    parcours: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }],
    departement: { type: mongoose.Schema.Types.ObjectId, ref: 'DepartementFaculty' },

});

const Speciality = mongoose.model("specialityFaculty", specialitySchema);

module.exports = Speciality;