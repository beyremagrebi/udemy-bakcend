const Level = require('../models/Level.js');
const Speciality = require('../models/Speciality.js')

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
/**
 * Endpoint to add levels to the database.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
const addLevels = async (req, res, next) => {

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
            newLevel.specility.push(speciality._id)
            addedLevels.push(await newLevel.save());
        }
    

        return res.status(200).json({message: 'Level added sucessfully', addedLevels});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }


};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
/**
 * Handles GET requests to /api/get-enterprise-levels/:enterpriseId
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} nest - Express middleware function
 */
const getAllLevels = async (req, res, nest) => {
    try {
         // Extract enterpriseId from request parameters
        const enterpriseId = req.params.enterpriseId;
        // Find all levels belonging to the enterpriseId
        const levels = await Level.find({ enterpriseId });
        // Return levels as a JSON response
        return res.status(200).json({ levels });
    } catch (error) {
         // Log error message to console
        console.log(error.message);
        // Return a 500 Internal Server Error with a message
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-level/:levelId
/**
 * Get one level by ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - JSON response containing the level or an error message
 */
const getOneLevel = async(req,res) =>{
    // Extract levelId from request parameters
    const {levelId} = req.params
    try {
        // Find the level in the database by its ID
        const level = await Level.findById(levelId) 
        level 
        // return a success response
        ? res.status(200).json(level)
        // return a error response 
        : res.status(404).json({message:"Level not found"})       
    } catch (error) {
        // return a 500 insernal server error with a message
        res.status(500).json({message:"Internal server error"})
    }
}

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
/**
 * Update level by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Request object.
 * @param {Object} res - Response object.
 * @param {Function} next - Next function.
 */
const updateLevelById = async (req, res, next) => {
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

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
/**
 * Delete a level by ID.
 * @author Firas & Aziz
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next function.
 */

const deleteLevelById = async (req, res, next) => {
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


module.exports = { addLevels, getAllLevels,getOneLevel, updateLevelById, deleteLevelById};