const Domaine = require("../../../models/Domaine");
const Departement = require("../../../models/Departement");
const Facility = require("../../../models/Facility");

exports.checkDomaineReferences = async(req,res) =>{
    const {code} = req.params;
    try {
        const domaine = await Domaine.findOne({code});
        if(!domaine){
            return res.status(404).json({message:"Domaine not found"});
        }
        const departements = await Departement.find({domaine:domaine._id});
        if(departements.length > 0){
            return res.status(201).json({message:"Domaine has references to departements"});
        }
        res.status(200).json({message:"Domaine is Ready to delete"});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
}

exports.deleteDomaineReferences = async(req,res) =>{
    const {code} = req.params;
    try {
        const domaine = await Domaine.findOne({code});
        if(!domaine){
            return res.status(404).json({message:"Domaine not found"});
        }
        domaine.departements = [];
        await domaine.save();
        await Departement.updateMany({ domaine: domaine._id }, { $unset: { domaine: true } });
        res.status(200).json({message:"Domaine references deleted successfully"});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
}
exports.deleteDomaine = async(req,res) =>{
    const {code} = req.params;
    try {
        const domaine = await Domaine.findOne({code});
        if(!domaine){
            return res.status(404).json({message:"Domaine not found"});
        }
        await Facility.updateOne({ _id: domaine.facilityId, "domaines": domaine._id }, { $pull: { "domaines": domaine._id } });
        await Departement.updateMany({ domaine: domaine._id }, { $unset: { domaine: true } });
        await domaine.deleteOne();

       res.status(200).json({message:"Domaine deleted successfully"});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
}