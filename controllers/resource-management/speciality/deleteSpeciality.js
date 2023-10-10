const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js');
const Facility = require("../../../models/Facility.js");
const Level = require("../../../models/Level.js");
const Subject = require("../../../models/Subject.js");





/**
 * Removes all references to a given speciality ID from various collections.
 * @author Med Aziz Guennichi
 * @param {string} specialitiId - The ID of the speciality to remove references for.
 * @return {Promise<void>} - A promise that resolves when all references are removed.
 */
async function removeSpecialityReferences(specialitiId){
  try {
    await Level.updateMany({specility:specialitiId},{$unset:{specility:specialitiId}});
    await Departement.updateMany({specialities:specialitiId},{$pull:{specialities:specialitiId}});
    await Classe.updateMany({specialitie:specialitiId},{$unset:{specialitie:specialitiId}});
    await Facility.updateMany({specialities:specialitiId},{$pull:{specialities:specialitiId}});
    await Subject.updateMany({specialities:specialitiId},{$pull:{specialities:specialitiId}});
  } catch (error) {
    console.error("Error removing speciality references:", error);
    throw error;
  }
}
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
      await removeSpecialityReferences(specialitiId);
      
      await specialitie.deleteOne()
      // Return success message
      res.status(200).json({message:"Speciality deleted succcessfully"})
    } catch (error) {
        // Return 500 error message
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
