const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js');
const { default: mongoose } = require("mongoose");
const Facility = require("../../../models/Facility.js");


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
/**
 * Get all specialities for a given facility Id
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getAllSpecialities = async (req, res, next) => {
    const {facilityId} = req.params // Get Speciality ID from request parameters
    try {
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"});
        }
        const specialitie = await Speciality.find({facilityId}).populate("departement levels")// Find all specialities for the given enterprise ID
        res.status(200).json(specialitie)// Respond with the specialities data
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//-------------------------------------
exports.getSpecialityByDepartementId = async(req,res) =>{
    const {departmentId} = req.params;
    try {
        if(!mongoose.Types.ObjectId.isValid(departmentId)){
            return res.status(404).json({message:"Departement not found"})
        }
        const specialities = await Speciality.find({departementId:departmentId});
        res.status(200).json({specialities})
    } catch (error) {
         // Log error message to console
         console.log(error.message);
         // Return a 500 Internal Server Error with a message
         return res.status(500).json({ message: "Internal Server Error" });
    }
}
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
/**
 * Retrieves a speciality by its ID from the database and sends it as a JSON response
 * @author Aziz Guennichi
 * @param {Object} req - The request object containing the speciality ID in the params
 * @param {Object} res - The response object to send the speciality as a JSON response or an error message
 */
exports.getSpecialitieById = async (req,res) =>{
    // Extract the speciality ID from the params of the request
    const {code} = req.params;
    try {
        // Find the speciality in the database by its ID
        const specialitie = await Speciality.findOne({code}).populate("departement levels")
    // If the speciality exists, send it as a JSON response with a 200 status code
    // Otherwise, send a 404 status code with an error message
        specialitie 
        ? res.status(200).json(specialitie) 
        : res.status(404).json({message:"Speciality not found"})
    } catch (error) {
    // If there was an error while trying to retrieve the speciality, log the error message and send a 500 status code with an error message
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}

exports.getSpecialitiesWithPagination = async(req,res,next) => {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const {facilityId} = req.params;
    try {
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        const specialities = await Speciality.find({facilityId}).populate("departement levels")
        .limit(size)
        .skip(page);
        res.status(200).json(specialities)
    } catch(error){
        console.log(error.message);
        return res.status(500).json({message:"Internal Server Error"})
    }
}