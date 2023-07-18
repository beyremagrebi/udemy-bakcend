const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')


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
        // Extract updated level from request body.
        const level = req.body;
        // Update level in database.
        await Level.findByIdAndUpdate(levelId, level);
        // Return success message.
        res.status(200).json({ message: `level with id ${levelId} updated successfully...`});

    } catch (error) {
        // Log error message.
        console.log(error.message);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
