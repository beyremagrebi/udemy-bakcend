const _Module = require("../../../models/_Module");
const Enterprise = require('../../../models/Enterprise')
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Speciality = require('../../../models/Speciality')
const Departement = require('../../../models/Departement');
const Facility = require("../../../models/Facility");


/**
 * Removes module references from various collections.
 * @author Med Aziz Guennichi
 * @param {string} moduleId - The ID of the module to remove references for.
 * @return {Promise} - A Promise that resolves when all references have been successfully removed.
 */
async function removeModuleReferences(moduleId){
  try {
    await Facility.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
    await Subject.updateMany({module:moduleId},{$unset:{module:moduleId}});
    await Level.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
    await Departement.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
  } catch (error) {
    console.error("Error removing module references:", error);
    throw error;
  }
}
//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
/**
 * Deletes a module by its ID.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The HTTP response object.
 */
exports.deleteModuleById = async (req, res, next) => {
    try {
      // Extract the module ID from the request parameters.
        const moduleId = req.params.moduleId;
      // Delete the module with the specified ID from the database.
        const { acknowledged, deletedCount } = await _Module.deleteOne({ '_id': moduleId });
        await removeModuleReferences(moduleId);
        // If the module was successfully deleted, return a 201 response.
        if(acknowledged === true && deletedCount > 0) {
            return res.status(201).json({message: `level with id ${moduleId} deleted successfully`});
        } else {
          // If the module was not deleted, return a 400 response with an appropriate error message.
            return res.status(400).json({message: `level with id ${moduleId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        // Handle any errors that occur during the deletion process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

