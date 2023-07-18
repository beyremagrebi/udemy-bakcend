const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
/**
 * Delete a level by ID.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next function.
 */

exports.deleteLevelById = async (req, res, next) => {
    try {
         // Extract level ID from request parameters.
        const levelId = req.params.levelId;
        // Delete level from database.
        const { acknowledged, deletedCount } = await Level.deleteOne({ '_id': levelId });
        // Check if level was successfully deleted and return appropriate response.
        if(acknowledged === true && deletedCount > 0) {
            // Return success message.
            return res.status(201).json({message: `level with id ${levelId} deleted successfully`});
        } else {
            // Return error message.
            return res.status(400).json({message: `level with id ${levelId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        // Log error message.
        console.log(error.message);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};