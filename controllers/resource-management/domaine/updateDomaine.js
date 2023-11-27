const Domaine = require("../../../models/Domaine");

const updateDomain = async(req,res) =>{
    const {code} = req.params;
    try {
        if(req.body.name === ""){
            return res.status(400).json({message:"Name is required"});
        }
        const domaine = await Domaine.findOneAndUpdate({code},{$set:{name:req.body.name}},{new:true});
        if(!domaine){
            return res.status(404).json({message:"Domaine not found"});
        }
        res.status(200).json(domaine);
    } catch (error) {
        console.log(error);
        res.status(500).json({message:"Internal Server Error"});
    }
}

module.exports = updateDomain;