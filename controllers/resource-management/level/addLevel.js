const Facility = require("../../../models/Facility.js");
const Level = require("../../../models/Level.js");
const Semester = require("../../../models/Semester.js");
const Speciality = require("../../../models/Speciality.js");
const { v4: uuidv4 } = require("uuid");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
/**
 * Adds new levels to a facility.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Promise<void>} - A promise that resolves with no value.
 */

exports.addLevel = async (req, res) => {
  try {
    // Extract the 'levels' data from the request body
    const levels = Array.isArray(req.body) ? req.body : req.body.levels;

    // Authorization part...
    const user = req.user;
    let facilityId;

    if (user.role === "company-admin") {
      if (!req.query.facilityId) {
        return res.status(400).json({ message: "FacilityId is required" });
      }
      const ownedFacilities = user.ownedFacilities;
      const facility = ownedFacilities.find(
        (facility) => facility._id.toString() === req.query.facilityId
      );
      if (!facility) {
        return res.status(400).json({
          message: "FacilityId does not match any of the users facilities",
        });
      }
      facilityId = req.query.facilityId;
    } else {
      facilityId = user.facility;
    }

    // Find the facility by its ID
    const facility = await Facility.findById(facilityId);

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    const existingLevelName = new Set(
      (await Level.find({ facilityId })).map((level) => level.name.toLowerCase())
    );
    const createdLevels = [];

    for (const level of levels) {
      const speciality = await Speciality.findOne({ code: level.speciality });
      const semestres = await Semester.find({code:{$in:level.semestres}});
      
      if (existingLevelName.has(level.name.toLowerCase())) {
        return res.status(400).json({
          message: `Le nom du niveau existant :${level.name}, merci de saisir un autre nom !`,
        });
      }
      const createdLevel = new Level({
        name: level.name,
        facilityId: facility._id,
        speciality:speciality && speciality._id,
        code: uuidv4(),
      });
      createdLevel.semestres = semestres && semestres.map(sem=>sem._id);
      if(semestres){
        for(const sem of semestres){
          sem.level = createdLevel._id;
          await sem.save();
        }
      }
      if (speciality) {
        speciality.levels.push(createdLevel._id);
        await speciality.save();
      }
      createdLevels.push(createdLevel);
      existingLevelName.add(level.name);
    }
    const savedLevels = await Level.insertMany(createdLevels);
    facility.levels.push(...savedLevels.map((level) => level._id));
    await facility.save();

    // Respond with a success message and the created levels
    res
      .status(201)
      .json({ message: "Levels created successfully", createdLevels });
  } catch (error) {
    // Handle any errors that occur during the execution of the function
    // Pass the error to the next middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
    console.log(error);
  }
};
