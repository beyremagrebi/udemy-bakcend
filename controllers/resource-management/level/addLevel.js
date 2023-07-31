const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
/**
 * Endpoint to add levels to the database.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
exports.addLevels = async (req, res, next) => {

    try {
        
        // todo authorization part...
        // Get levels array from request body
        const levels = req.body;
        const speciality = await Speciality.findById(req.params.speciality)
        
        // data validation loop...
        if(!levels || !Array.isArray(levels) || levels.length === 0) {
            return res.status(400).json({ message: 'please prived a valid array of levels'});
        }
        // Loop through levels array for data validation
        for(const level of levels) {
            console.log(level);
        }
        // end of the validation loop phase...

        const addedLevels = new Array();
        for(const level of levels) {
            const newLevel = new Level(level);
            speciality && speciality.levels.push(newLevel)
            await speciality.save()
            speciality && newLevel.specility.push(speciality._id)
            addedLevels.push(await newLevel.save());
        }
    

        return res.status(200).json({message: 'Level added sucessfully', addedLevels});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }


};