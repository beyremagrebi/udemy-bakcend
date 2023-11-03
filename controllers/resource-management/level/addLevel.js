const { default: mongoose } = require('mongoose');
const Facility = require('../../../models/Facility.js');
const Level = require('../../../models/Level.js');
const Speciality = require('../../../models/Speciality.js')
const Departement = require("../../../models/Departement.js");
const { globalFunction } = require('../resourseHelp.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
/**
 * Adds new levels to a facility.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Promise<void>} - A promise that resolves with no value.
 */

exports.addLevel = async (req, res, next) => {
    try {
        // Extract the 'levels' data from the request body
        const levels = Array.isArray(req.body) ? req.body : req.body.levels;

        // Authorization part...
        const user = req.user;
        let facilityId;

        if(user.role === "company-admin"){
          if(!req.query.facilityId){
            return res.status(400).json({message:"FacilityId is required"})
          }
          const ownedFacilities = user.ownedFacilities;
          const facility = ownedFacilities.find(
            (facility)=>facility._id.toString() === req.query.facilityId
          );
          if(!facility){
            return res.status(400).json({
              message:"FacilityId does not match any of the users facilities"
            })
          }
          facilityId = req.query.facilityId;
        }else{
          facilityId = user.facility;
        }

        // Find the facility by its ID
        const facility = await Facility.findById(facilityId);

        if (!facility) {
            return res.status(404).json({ message: "Facility not found" });
        }

        const createdLevels = [];
        let specialityFound;
        let departementFound;

        // Create levels from the provided data
        for (const levelData of levels) {
            if (levelData.speciality) {
                // Check if the 'speciality' field is a valid ObjectId
                if (!mongoose.isValidObjectId(levelData.speciality)) {
                    return res.status(404).json({ message: "Speciality not found" });
                }
                specialityFound = await Speciality.findById(levelData.speciality);
            }

            if (levelData.departement) {
                // Check if the 'departement' field is a valid ObjectId
                if (!mongoose.isValidObjectId(levelData.departement)) {
                    return res.status(404).json({ message: "Department not found" });
                }
                departementFound = await Departement.findById(levelData.departement);
            }

            // Create a new 'Level' instance with relevant data
            const level = new Level({
                ...levelData,
                facilityId: facility && facility._id,
                speciality: specialityFound && specialityFound._id,
                departementId: departementFound && departementFound._id,
            });

            // Save the newly created level
            await level.save();
            createdLevels.push(level);
        }

        // Update the facility and related entities with the created levels
        facility.levels.push(...createdLevels.map((level) => level._id));
        await facility.save();

        // Update the department if a department is associated with the levels
        departementFound && departementFound.levels.push(...createdLevels.map((level) => level._id));
        departementFound && await departementFound.save();

        // Update the speciality if a speciality is associated with the levels
        specialityFound && specialityFound.levels.push(...createdLevels.map((level) => level._id));
        specialityFound && await specialityFound.save();

        // Respond with a success message and the created levels
        res.status(201).json({ message: "Levels created successfully", createdLevels });
    } catch (error) {
        // Handle any errors that occur during the execution of the function
        // Pass the error to the next middleware
        res.status(500).json({ message: "Internal server error", error: error.message });
        console.log(error);
    }
}
