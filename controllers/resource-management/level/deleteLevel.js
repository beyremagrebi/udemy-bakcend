const Facility = require('../../../models/Facility.js');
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
    const {levelId} = req.params;
    try {
        const level = await Level.findById(levelId);
        if(!level){
            return res.status(404).json({message:"Level not found"})
        }
        const facility = await Facility.findById(level.facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        facility.levels.pull(level._id);
        await facility.save();
        await level.deleteOne();
        res.status(200).json({message:"Level deleted successfully"})

    } catch (error) {
        // Log error message.
        console.log(error.message);
        // Return error response.
        return res.status(500).json({ message: "Internal Server Error" });
    }
};