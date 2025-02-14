
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');


const sousPeriodeSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code: { type: String, unique: true, default: uuidv4},
    start: { type: String },
    end: { type: String },
    specialities : [{ type: mongoose.Schema.Types.ObjectId, ref: 'specialityFaculty' }],
    troncs : [{ type: mongoose.Schema.Types.ObjectId, ref: 'troncFaculty' }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    //module
    modules : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
    niveaux: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LevelAndFiliere' }],
    type: { type: String, enum: ['semestre', 'trimestre'],required: true, }

});
sousPeriodeSchema.pre("deleteOne",{document:true,query:false},async function(next){
    await mongoose.model("specialityFaculty").updateMany({ _id: { $in: this.specialities } }, { $pull: { sousPeriodes: this._id } });
    await mongoose.model("troncFaculty").updateMany({ _id: { $in: this.troncs } }, { $pull: { sousPeriodes: this._id } });
    await mongoose.model("LevelAndFiliere").updateMany({ _id: { $in: this.niveaux } }, { $pull: { sousPeriodes: this._id } });
    
    // TODO: it will be the same in modules
    await mongoose.model("Module").updateMany({ _id: { $in: this.modules } }, { $pull: { sousPeriode: this._id } });
    next();
})


const SousPeriode = mongoose.model("SousPeriode", sousPeriodeSchema, "sousPeriodes", { strict: false });

module.exports = SousPeriode;

