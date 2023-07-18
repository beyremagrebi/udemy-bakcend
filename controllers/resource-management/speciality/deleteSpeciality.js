const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js')

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
/**
 * Deletes a speciality by its ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Object} - Express response object
 */

exports.deleteSpecialityById = async (req, res, next) => {
    // Extract specialityId from request params
    const {specialitiId} = req.params
    try {
        // Find speciality by ID
        const specialitie = await Speciality.findById(specialitiId)
         // If speciality not found, return 404
        if(!specialitie){
            return res.status(404).json({message:"Speciality not found"})
        }
        // Find enterprise associated with speciality
        const enterprise = await Enterprise.findById(specialitie.enterpriseId)
         // If enterprise not found, return 404
        if(!enterprise){
            return res.status(404).json({message:"Enterprise not found"})
        }
        // Find departement associated with speciality
        const departement = await Departement.findById(specialitie.departmentId)
      if(!departement){
        // If departement not found, return 404
        return res.status(404).json({message:"Deparatement not found"})
      }
      // Delete speciality and remove it from department and enterprise
      await specialitie.deleteOne()
      await departement.specialities.pull(specialitie._id)
      await departement.save()
      await enterprise.speciality.pull(specialitie._id)
      await enterprise.save()
      // Return success message
      res.status(200).json({message:"Speciality deleted succcessfully"})
    } catch (error) {
        // Return 500 error message
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
