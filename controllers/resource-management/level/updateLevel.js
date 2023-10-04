const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require('../../../models/Departement');
const { globalFunction } = require('../resourseHelp.js');


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
/**
 * Update level by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Request object.
 * @param {Object} res - Response object.
 * @param {Function} next - Next function.
 */
exports.updateLevelById = async (req, res, next) => {
    try {
        // Extract level ID from request parameters.
        const levelId = req.params.levelId;
        // Extract updated level from request body.
       const level = await Level.findById(levelId);
       if(!level){
        return res.status(404).json({message:"Level not found"})
       }
       if(req.body.departement && req.body.departement !== level.departementId){
        const oldDepartement = await Departement.findById(level.departementId);
        if(oldDepartement){
            oldDepartement.levels.pull(level._id);
            await oldDepartement.save();
        }
        
        const newDepartement = await Departement.findById(req.body.departement);
        newDepartement && newDepartement.levels.push(level._id);
        await newDepartement.save();
        level.departementId = newDepartement && newDepartement._id
        await level.save();
       }
       if(req.body.speciality && req.body.speciality !== level.specility){
        const oldSpeciality = await Speciality.findById(level.specility);
        if(oldSpeciality){
        oldSpeciality.levels.pull(level._id);
        await oldSpeciality.save();
        }
        
        const newSpeciality = await Speciality.findById(req.body.speciality);
        newSpeciality && newSpeciality.levels.push(level._id);
        await newSpeciality.save();
        level.specility = newSpeciality && newSpeciality._id
        await level.save();
       }
    //    if(req.body.name){
    //     const validateName = await globalFunction({levelName:req.body.name});
    //     if(!validateName){
    //         return res.status(400).json({message:"this name already used"})
    //     }
    //    }
        // Update level in database.
       const updatedLevel =  await Level.findByIdAndUpdate(levelId, req.body,{new:true});
        // Return success message.
        res.status(200).json({ message: `level with id ${levelId} updated successfully...`,data:updatedLevel});

    } catch (error) {
        // Log error message.
        console.log(error);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
