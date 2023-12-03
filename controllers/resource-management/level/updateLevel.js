const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
/**
 * Update level by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Request object.
 * @param {Object} res - Response object.
 * @param {Function} next - Next function.
 */
exports.updateLevelById = async (req, res) => {
    const {code} = req.params;
    try {
       if(req.body.name === ""){
        return res.status(400).json({ message: "Name is required" });
       }
       const level = await Level.findOne({code});
       if(!level){
        return res.status(404).json({message:"Level not found"});
       }
        const otherLevels = await Level.find({facilityId:level.facilityId});
        let dublicateNameFound = false;
        otherLevels.forEach((l)=>{
            if(l.name.toUpperCase() === req.body.name.toUpperCase() && l.code !== code){
                dublicateNameFound = true;
            }
        });
        if(dublicateNameFound){
            return res.status(400).json({ message: `Le nom du niveau existant :${req.body.name}, merci de saisir un autre nom !` });
        } 

       level.name = req.body.name;
       await level.save();
       res.status(200).json({message:"Level updated successfully"});
    } catch (error) {
        // Log error message.
        console.log(error);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.updateLevelSpeciality = async(req,res) =>{
    const {code} = req.params;
    try {
        const level = await Level.findOne({code});
        if(!level){
            return res.status(404).json({message:"Level not found"});
        }
        const oldSpeciality = await Speciality.findById(level.speciality);
        const speciality = await Speciality.findOne({code:req.body.speciality});
        if(!speciality){
            return res.status(404).json({message:"Speciality not found"});
        }
        if(oldSpeciality){
            oldSpeciality.levels.pull(level._id);
            await oldSpeciality.save();
        }
        speciality.levels.push(level._id);
        await speciality.save();
        level.speciality = speciality._id;
        await level.save();
        res.status(200).json({message:"Level updated successfully"});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}