const { default: mongoose } = require('mongoose');
const Facility = require('../../../models/Facility.js');
const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require("../../../models/Departement.js");
const { globalFunction } = require('../resourseHelp.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
/**
 * Endpoint to add levels to the database.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
exports.addLevels = async (req, res, next) => {

    try {
        
        // todo authorization part...
        const userLogged = req.user;
        let facilityId;
        if(userLogged.role === "company-admin"){
            if(!req.query.facilityId){
                return res.status(400).json({message:"facilityId is required"})
            }
            const ownedFacilities = userLogged.ownedFacilities;
            facilityId = req.query.facilityId
            const matchsIds = ownedFacilities.find(
                (facility)=>facility._id.toString() === facilityId
            )
            if(!matchsIds){
                return res.status(400).json({message:"facilityId does not match any of the user's facilities"})
            }
        }else{
            facilityId = userLogged.facility;
        }
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }

        // Get levels array from request body
        const levels = req.body;
        const levelName = levels.map(level=>level.name);
        const validateName = await globalFunction(levelName);
        if(!validateName){
            return res.status(400).json({message:"this name already used"})
        }
        // const speciality = await Speciality.findById(req.params.speciality)
        
        // data validation loop...
        if(!levels || !Array.isArray(levels) || levels.length === 0) {
            return res.status(400).json({ message: 'please prived a valid array of levels'});
        }
        // Loop through levels array for data validation
        for(const level of levels) {
            console.log(level);
        }
        // end of the validation loop phase...

        const addedLevels = new Array();
        for(const level of levels) {
            const newLevel = new Level(level);
            newLevel.speciality.push(newLevel.specility)

            // speciality && speciality.levels.push(newLevel)
            // await speciality.save()
            speciality && newLevel.specility.push(speciality._id)
            newLevel.facilityId =facility && facility._id;
            addedLevels.push(await newLevel.save());
        }
    

        return res.status(200).json({message: 'Level added sucessfully', addedLevels});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }


};

exports.addLevel = async (req,res,next) =>{
    try {
        const levels = Array.isArray(req.body) ? req.body : req.body.levels;

           // todo authorization part...
           const userLogged = req.user;
           let facilityId;
           if(userLogged.role === "company-admin"){
               if(!req.query.facilityId){
                   return res.status(400).json({message:"facilityId is required"})
               }
               const ownedFacilities = userLogged.ownedFacilities;
               facilityId = req.query.facilityId
               const matchsIds = ownedFacilities.find(
                   (facility)=>facility._id.toString() === facilityId
               )
               if(!matchsIds){
                   return res.status(400).json({message:"facilityId does not match any of the user's facilities"})
               }
           }else{
               facilityId = userLogged.facility;
           }
           const facility = await Facility.findById(facilityId);
           if(!facility){
               return res.status(404).json({message:"Facility not found"})
           }
        //    const speciality = levels.map(level=>level.speciality)
        //    const specialityFound = await Speciality.findById(speciality);
        //    if(speciality && !specialityFound ){
        //     return res.status(404).json({message:"Speciality not found"})
        //    }
           const createdLevels = [];
           let specialityFound;
           let departementFound;
           for(const levelData of levels){
            if(levelData.speciality){
                if(!mongoose.isValidObjectId(levelData.speciality)){
                    return res.status(404).json({message:"Speciality not found"})
                }
                specialityFound = await Speciality.findById(levelData.speciality);

            };
            if(levelData.departement){
                if(!mongoose.isValidObjectId(levelData.departement)){
                    return res.status(404).json({message:"departement not found"})
                };
                departementFound = await Departement.findById(levelData.departement);
            }
               const level = new Level({
                   ...levelData,
                   facilityId:facility && facility._id,
                   specility:specialityFound && specialityFound._id,
                   departementId:departementFound && departementFound._id,
               });
               await level.save();
               createdLevels.push(level);
               
           }
           facility.levels.push(...createdLevels.map((level)=>level._id))
           await facility.save();
           departementFound && departementFound.levels.push(...createdLevels.map((level)=>level._id));
           departementFound && await departementFound.save();
           specialityFound && specialityFound.levels.push(...createdLevels.map((level)=>level._id)) 
          specialityFound && await specialityFound.save();
           res.status(201).json({message:"Levels created successfully",createdLevels})
    } catch (error) {
         // Pass the error to the next middleware
    res
    .status(500)
    .json({ message: "Internal server error", error: error.message });
        console.log(error)
    }
}