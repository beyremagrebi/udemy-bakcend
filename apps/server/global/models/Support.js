const mongoose = require ("mongoose") ; 

const supportSchema = new mongoose.Schema(
  {
    nom : {type : String, required : true},
    email : {type:String} ,
    probleme : {type : String} , 
    description : {type : String } ,
    fichiers: [{ type: String }],
    statut: {
        type: String,
        enum: ["A faire", "En cours", "Terminer"],
        default: "A faire",
      },
  }, 
  {timestamps:true}
); 

module.exports = mongoose.model("Support",supportSchema,"supports", {strict : false });

