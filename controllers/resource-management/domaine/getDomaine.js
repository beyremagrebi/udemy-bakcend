const Domaine = require("../../../models/Domaine");

const getAllDomain = async(req,res) =>{
    const {facilityId} = req.params;
    try {
        const domaines = await Domaine.find({facilityId});
        res.status(200).json(domaines);
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
}

const getDomainByCode = async(req,res) =>{
    const {code} = req.params;
    try {
        const domaine = await Domaine.findOne({code}).populate("departements");
        if(!domaine){
            return res.status(404).json({message:"Domaine not found"});
        }
        res.status(200).json(domaine);
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal server error"});
    }
}
module.exports = {
    getAllDomain,
    getDomainByCode
}