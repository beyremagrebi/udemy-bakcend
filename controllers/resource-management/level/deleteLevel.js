const { default: mongoose } = require('mongoose');
const Facility = require('../../../models/Facility.js');
const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require('../../../models/Departement.js');
const _Module = require('../../../models/_Module.js');
const Classe = require('../../../models/Classe.js');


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
        await Speciality.updateMany({levels:levelId},{$pull:{levels:levelId}});

        await _Module.updateMany({ levelId: levelId }, { $unset: { levelId: levelId } });
        await Classe.updateMany({ level: levelId }, { $unset: { level: levelId } });

    } catch (error) {
        console.error("Error removing level references:", error);
        throw error;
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

exports.deleteLevelById = async (req, res, next) => {
    const { levelId } = req.params;
    try {
        const level = await Level.findById(levelId);
        if (!level) {
            return res.status(404).json({ message: "Level not found" });
        }

        await removeLevelReferences(levelId); // Remove references

        await Level.deleteOne({ _id: levelId });

        res.status(200).json({ message: "Level deleted successfully" });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};