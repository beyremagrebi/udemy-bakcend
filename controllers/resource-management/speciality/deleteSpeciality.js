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

/**
 * Deletes the speciality references associated with the given ID.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The response object with a status and message.
 */
exports.deleteSpecailityReferences = async(req,res,next) =>{
  const {id} =  req.params;
  try {
    const speciality = await Speciality.findById(id);
    if(!speciality){
      return res.status(404).json({message:"Speciality not found"})
    }
    for(const classe of speciality.classes){
      const cls = await Classe.findOne({_id:classe});
      cls.specialitie = null;
      await cls.save();
    }
      speciality.classes = [];
      speciality.modules = [];
      speciality.subjects = [];
      await speciality.save();
      await Classe.updateMany({specialitie:id},{$unset:{specialitie:id}});
      await Subject.updateMany({specialities:id},{$pull:{specialities:id}});
      res.status(200).json({message:"Speciality references removed successfully"})
    } catch (error) {
    res
    .status(500)
    .json({ message: "Internal server error", error: error.message });
    
  }
}

/**
 * Checks if there are any references to a speciality before deleting it.
 * @author Med Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 * @return {Promise} A promise that resolves to nothing.
 */
exports.checkSpecialityReferences = async(req,res,next) =>{
  const {id} = req.params;
  try {
    const speciality = await Speciality.findById(id);
    if(!speciality){
      return res.status(404).json({message:"Speciality not found"})
    }
    const classes = await Classe.find({specialitie:id});
    if(classes.length > 0){
      return res.status(201).json({message:"Speciality has classes"})
    }
    res.status(200).json({message:"Specaility is ready to delete"})
  } catch (error) {
    res
    .status(500)
    .json({ message: "Internal server error", error: error.message });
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
