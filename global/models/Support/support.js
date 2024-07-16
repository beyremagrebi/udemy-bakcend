const mongoose = require ("mongoose") ; 

const Schema = mongoose.Schema ; 

const supportSchema = new Schema ({

    Nom : {type : String },
    email : {type:String} ,
    Probleme : {type : String} , 
    Description : {type : String } ,
    fichiers: [{ type: String }],
    statut: {
        type: String,
        enum: ["A faire", "En cours", "Terminer"],
        default: "A faire",
      },
}, {timestamps:true}); 

module.exports = mongoose.model("Support",supportSchema,"Supports", {strict : false });

