const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js')


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
/**
 * Update a speciality by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Next middleware function.
 */
exports.updateSpecialityById = async (req, res, next) => {
    // Extract specialityId from request parameters
    const {specialityId} = req.params
    try {
        // Find and update speciality by ID using req.body
       const specialitie = await Speciality.findByIdAndUpdate(specialityId,{
           $set: req.body
       },
       {
        new: true
       }
       )
       // If speciality is found, return it. Otherwise, return error message.
       specialitie 
       ? res.status(200).json(specialitie) 
       : res.status(404).json({message:"Speciality not found"})
    } catch (error) {
        // Return internal server error if there is an error
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};