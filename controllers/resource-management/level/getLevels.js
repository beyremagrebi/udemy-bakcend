const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
/**
 * Handles GET requests to /api/get-enterprise-levels/:enterpriseId
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} nest - Express middleware function
 */
exports.getAllLevels = async (req, res, nest) => {
    try {
         // Extract enterpriseId from request parameters
        const facilityId = req.params.facilityId;
        // Find all levels belonging to the enterpriseId
        const levels = await Level.find({ facilityId }).populate("departementId specility classes");
        // Return levels as a JSON response
        return res.status(200).json({ levels });
    } catch (error) {
         // Log error message to console
        console.log(error.message);
        // Return a 500 Internal Server Error with a message
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.getSpecialitiesLevels = async(req,res) =>{
    const {specility} = req.params;
    try {
        const levels = await Level.find({ specility: specility }).populate("departementId specility");
        res.status(200).json(levels)
    } catch (error) {
         // Log error message to console
         console.log(error.message);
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
    const {levelId} = req.params
    try {
        // Find the level in the database by its ID
        const level = await Level.findById(levelId) 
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
