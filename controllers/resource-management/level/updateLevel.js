const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require('../../../models/Departement');
const { globalFunction } = require('../resourseHelp.js');


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
/**
 * Update level by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Request object.
 * @param {Object} res - Response object.
 * @param {Function} next - Next function.
 */
exports.updateLevelById = async (req, res, next) => {
    try {
        // Extract level ID from request parameters.
        const levelId = req.params.levelId;

        // Extract updated level from the database.
        const level = await Level.findById(levelId);
        if (!level) {
            return res.status(404).json({ message: "Level not found" });
        }

        // Update departement if needed.
        if (req.body.departement && req.body.departement !== level.departementId) {
            await updateDepartement(level, req.body.departement);
        }

        // Update speciality if needed.
        if (req.body.speciality && req.body.speciality !== level.speciality) {
            await updateSpeciality(level, req.body.speciality);
        }

        // Update the level in the database.
        const updatedLevel = await Level.findByIdAndUpdate(levelId, req.body, { new: true });

        // Return success message.
        res.status(200).json({ message: `Level with id ${levelId} updated successfully...`, data: updatedLevel });
    } catch (error) {
        // Log error message.
        console.log(error);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
/**
 * Update the department of a given level.
 * @author Med Aziz Guennichi
 * @param {Object} level - The level to update.
 * @param {string} newDepartmentId - The ID of the new department.
 */
async function updateDepartement(level, newDepartementId) {
    // Find the old department and remove the level from its levels array
    const oldDepartement = await Departement.findById(level.departementId);
    // If the old departement exists
    if (oldDepartement) {
        // Remove the level from the old departement's levels array
        oldDepartement.levels.pull(level._id);
        // Save the changes to the old departement
        await oldDepartement.save();
    }
    // Find the new department and add the level to its levels array
    const newDepartement = await Departement.findById(newDepartementId);
    // If the new departement exists
    if (newDepartement) {
        // Add the level to the new departement's levels array
        newDepartement.levels.push(level._id);
        // Save the changes to the new departement
        await newDepartement.save();
        // Update the level's departement field
        level.departementId = newDepartement._id;
    }
    // Save the updated level
    await level.save();
}
/**
 * Update the speciality of a level.
 * @author Med Aziz Guennichi
 * @param {Object} level - The level object to update.
 * @param {string} newSpecialityId - The ID of the new speciality.
 * @returns {Promise} A promise that resolves when the update is complete.
 */
async function updateSpeciality(level, newSpecialityId) {
    // Find the old speciality by ID
    const oldSpeciality = await Speciality.findById(level.speciality);
     // If the old speciality exists
    if (oldSpeciality) {
        // Remove the level from the old speciality's levels array
        oldSpeciality.levels.pull(level._id);
         // Save the changes to the old speciality
        await oldSpeciality.save();
    }
    // Find the new speciality by ID
    const newSpeciality = await Speciality.findById(newSpecialityId);
     // If the new speciality exists
    if (newSpeciality) {
         // Add the level to the new speciality's levels array
        newSpeciality.levels.push(level._id);
        // Save the changes to the new speciality
        await newSpeciality.save();
         // Update the level's speciality field
        level.speciality = newSpeciality._id;
    }
     // Save the changes to the level
    await level.save();
}
