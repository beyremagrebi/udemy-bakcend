const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const formationSchema = new mongoose.Schema({
    name: { type: String },
    code:{type:String,unique:true, default:uuidv4},
    nbrNiveaux: { type: Number },
    filieres : [{ type: mongoose.Types.ObjectId, ref: "Filiere" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    type: { type: String, enum: ['semestre', 'trimestre'],required: true, }
},
{timestamps:true}
);

const Formation = mongoose.model("Formation", formationSchema, "formations",{ strict: false });

module.exports = Formation;
