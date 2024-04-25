const Entreprise = require("../../models/Enterprise");

exports.getnbEntreprisesActiveAndDésactive = async (req, res)=>{
    try{
        const entreprises = await Entreprise.find().populate({
            path:"enterpriseAdmin",
            select:"etat -_id"
        });

        let nbEntreprisesActive =0;
        let nbEntreprisesDésactive = 0;
        entreprises.forEach((entreprise)=>{
            if(entreprise.enterpriseAdmin.etat == "active"){
                nbEntreprisesActive++;
            }else if(entreprise.enterpriseAdmin.etat == "desactive"){
                nbEntreprisesDésactive++;
            }
        })

        res.status(200).send({
            nbEntreprisesActive : nbEntreprisesActive,
            nbEntreprisesDésactive : nbEntreprisesDésactive,
        })
       
    }catch(err){
        res.status(500).send("Internal Server Error");
    }
}