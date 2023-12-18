const Facility = require('../../../models/Facility.js');
const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require('../../../models/Departement.js');
const _Module = require('../../../models/_Module.js');
const Classe = require('../../../models/Classe.js');
const Subject = require('../../../models/Subject.js');


/**
 * Removes all level references from various collections.
 * @author Med Aziz Guennichi
 * @param {string} levelId - The ID of the level to remove references from.
 * @return {Promise<void>} - A promise that resolves when all references are removed.
 */
async function removeLevelReferences(levelId) {
  try {
    await Facility.updateMany({ levels: levelId }, { $pull: { levels: levelId } });
    await Departement.updateMany({ levels: levelId }, { $pull: { levels: levelId } });
    await Speciality.updateMany({ levels: levelId }, { $pull: { levels: levelId } });

    await _Module.updateMany({ level: levelId }, { $unset: { level: levelId } });
    await Classe.updateMany({ level: levelId }, { $unset: { level: levelId } });

  } catch (error) {
    console.error("Error removing level references:", error);
    throw error;
  }
}
/**
 * Deletes all references to a level.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @return {Promise} A promise that resolves when all references are deleted.
 */
exports.deleteLevelReferences = async (req, res) => {
  const { code } = req.params;
  try {
    // Find the level by its ID
    const level = await Level.findOne({ code });
    // If the level is not found, return a 404 response
    if (!level) {
      return res.status(404).json({ message: "Level not found" })
    }
    // Remove the level reference from all associated classes
    for (const classe of level.classes) {
      const cls = await Classe.findOne({ _id: classe });
      cls.level = null;
      await cls.save();
    }
    // Clear the modules and classes arrays in the level
    level.subjects = [];
    level.modules = [];
    level.classes = [];
    await level.save();
    // Remove the levelId field from all associated modules
    await _Module.updateMany({ levelId: level._id }, { $unset: { levelId: true } });
    // Remove the level field from all associated classes
    await Classe.updateMany({ level: level._id }, { $unset: { level: true } });
    await Subject.updateMany({ level: level._id }, { $unset: { level: true } })
    // Return a 200 response with a success message
    res.status(200).json({ message: "Level References removed successfully" })
  } catch (error) {
    // If an error occurs, log the error and return a 500 response
    console.log(error);
    res.status(500).json({ message: "Something went wrong" })
  }
}
/**
 * Checks if there are any level references before deleting a level.
 * @author Med Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 * @return {object} The response object with a message indicating if the level is ready to delete.
 */
exports.deleteLevelReferences = async (req, res) => {
  const { code } = req.params;
  try {
    // Find the level by its ID
    const level = await Level.findOne({ code });
    // If the level is not found, return a 404 response
    if (!level) {
      return res.status(404).json({ message: "Level not found" })
    }
    // Remove the level reference from all associated classes
    for (const classe of level.classes) {
      const cls = await Classe.findOne({ _id: classe });
      cls.level = null;
      await cls.save();
    }
    // Clear the modules and classes arrays in the level
    level.subjects = [];
    level.modules = [];
    level.classes = [];
    await level.save();
    // Remove the levelId field from all associated modules
    await _Module.updateMany({ level: level._id }, { $unset: { level: true } });
    // Remove the level field from all associated classes
    await Classe.updateMany({ level: level._id }, { $unset: { level: true } });
    await Subject.updateMany({ level: level._id }, { $unset: { level: true } })
    // Return a 200 response with a success message
    res.status(200).json({ message: "Level References removed successfully" })
  } catch (error) {
    // If an error occurs, log the error and return a 500 response
    console.log(error);
    res.status(500).json({ message: "Something went wrong" })
  }
}
//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
/**
 * Delete a level by ID.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next function.
 */

exports.deleteLevelById = async (req, res) => {
  const { code } = req.params;
  try {
    const level = await Level.findOne({ code });
    if (!level) {
      return res.status(404).json({ message: "Level not found" });
    }

    await removeLevelReferences(level._id); // Remove references

    await Level.deleteOne({ _id: level._id });

    res.status(200).json({ message: "Level deleted successfully" });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
