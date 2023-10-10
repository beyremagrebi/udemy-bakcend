const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
// const classeModel = require("../../../models/ClasseExample");<
const Salle = require("../../../models/Salle");
const Enterprise = require("../../../models/Enterprise");
const User = require("../../../models/User");
const Facility = require("../../../models/Facility");
const Speciality = require("../../../models/Speciality");
const Level = require("../../../models/Level");
const Classe = require("../../../models/Classe");
const _Module = require("../../../models/_Module");
const Subject = require("../../../models/Subject");


/**
 * Removes references to a department.
 * @author Med Aziz Guennichi
 * @param {string} id - The ID of the department to remove references for.
 * @return {Promise<void>} A promise that resolves when all references have been removed.
 */
async function removeDepartementReferences(id){
  try {
   await Facility.updateMany({departements:id},{$pull:{departements:id}});
   await Speciality.updateMany({departmentId:id},{$unset:{departmentId:id}});
   await Level.updateMany({departementId:id},{$unset:{departementId:id}});
   await Salle.updateMany({departement:id},{$unset:{departement:id}});
   await Classe.updateMany({departementId:id},{$unset:{departementId:id}});
   await _Module.updateMany({departementId:id},{$unset:{departementId:id}});
   await Subject.updateMany({departements:id},{$pull:{departements:id}});
  } catch (error) {
    console.error("Error removing departement references:", error);
    throw error;
}

}
//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
/**
 * Deletes a department and its associated Salles and removes the reference to the department from any enterprise that it is associated with.
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} - The response object with a success message or an error message and status code
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.deleteDepartement = async (req, res, next) => {
    const { id } = req.params;
  
    try {
      //----------------------------------------------------- user Authorization
      // const admin = await User.findById(req.user._id);
      // if (
      //   !admin ||
      //   (admin.role !== "superAdmin" &&
      //     admin.role !== "admin" &&
      //     admin.role !== "editor")
      // ) {
      //   return res.status(401).json({ message: "unauthorized" });
      // }
      const departement = await Departement.findById(id);
      if (!departement) {
        // Return a 404 response if the department is not found
        return res.status(404).json({ message: "Departement not found" });
      }
      
      await removeDepartementReferences(id);
  
      // Delete the departement
      await departement.deleteOne();
      // Return a success response
      res
        .status(200)
        .json({ message: "Departement is deleted successfully" });
    } catch (error) {
      // Pass any errors to the error handling middleware
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };