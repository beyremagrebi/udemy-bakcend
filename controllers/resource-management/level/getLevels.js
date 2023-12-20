const Facility = require('../../../models/Facility.js');
const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require('../../../models/Departement.js')
const _Module = require('../../../models/_Module.js')

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
/**
 * Handles GET requests to /api/get-enterprise-levels/:enterpriseId
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express middleware function
 */
exports.getAllLevels = async (req, res) => {
    try {
         // Extract enterpriseId from request parameters
        const facilityId = req.params.facilityId;
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        // Find all levels belonging to the enterpriseId
        const levels = await Level.find({ facilityId }).populate("speciality classes modules semestres");

        for (const level of levels) {
            const speciality = level.speciality;
            if(!speciality) continue;
            const departementAffecte = await Departement.findById(speciality.departement);
            level.speciality.departement = departementAffecte;
        }
        // Return levels as a JSON response
        return res.status(200).json({ levels });
    } catch (error) {
         // Log error message to console
        console.log(error);
        // Return a 500 Internal Server Error with a message
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.getSpecialitiesLevels = async(req,res) =>{
    const {speciality} = req.params;
    try {
        const specialityFind = await Speciality.findById(speciality);
        if(!specialityFind){
            return res.status(404).json({message:"Speciality not found"})
        }
        const levels = await Level.find({ speciality: speciality }).populate("departementId speciality");
        res.status(200).json(levels)
    } catch (error) {
         // Log error message to console
         console.log(error);
         // Return a 500 Internal Server Error with a message
         return res.status(500).json({ message: "Internal Server Error" });
    }
}
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-level/:levelId
/**
 * Get one level by ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - JSON response containing the level or an error message
 */
exports.getOneLevel = async(req,res) =>{
    // Extract levelId from request parameters
    const {code} = req.params
    try {
        // Find the level in the database by its ID
        const level = await Level.findOne({code}).populate("speciality modules subjects") ;
        const speciality = level.speciality;
        if(speciality && speciality.departement){
          const departementAffecte = await Departement.findById(speciality.departement).populate("domaine");
          level.speciality.departement = departementAffecte;
        }
        const modules = level.modules;
        if(modules){
          for(const module of modules){
            const moduleFind = _Module.findById(module._id).populate("semester subjects");
            level.modules.push(moduleFind);
          }
        }
       
        level 
        // return a success response
        ? res.status(200).json(level)
        // return a error response 
        : res.status(404).json({message:"Level not found"})       
    } catch (error) {
        // return a 500 insernal server error with a message
        res.status(500).json({message:"Internal server error"})
    }
}
// --------------------------------------------------------------------------------
exports.getLevelsWithPagination = async(req,res) =>{
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const {facilityId} = req.params;
    try {
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        if(size === 0){
            return res.status(200).json([]);
        }
        const levels = await Level.find({facilityId}).populate("departementId speciality classes")
        .limit(size)
        .skip(page)
        res.status(200).json(levels);

    } catch (error) {
        console.log(error);
        // return a 500 insernal server error with a message
        res.status(500).json({message:"Internal server error"})
    }
}
