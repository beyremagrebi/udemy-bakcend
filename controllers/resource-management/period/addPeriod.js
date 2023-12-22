const Facility = require("../../../models/Facility");
const Period = require("../../../models/Period");
const Level = require("../../../models/Level");
const { v4: uuidv4 } = require("uuid");

/**
 * Adds new periods for a facility. 
 * @author Med Aziz Guennichi
 * Checks user permissions and validates input data.
 * Loops through the periods in the request body, 
 * creates Period objects, saves them to the db.
 * Associates new periods with the facility and levels.
 * Returns the saved periods.
*/
exports.addPeriod = async (req, res) => {
  try {
    const user = req.user;
    let facilityId;

    // Check if user is company admin
    if (user.role === "company-admin") {

      // Check if facilityId is provided
      if (!req.query.facilityId) return res.status(400).json({ message: "You should specified the facility" });

      // Get user owned facilities
      const ownedFacilities = user.ownedFacilities;

      // Check if user owns the facility
      const matchIds = ownedFacilities.find(facility => facility._id.toString() === req.query.facilityId);
      if (!matchIds) return res.status(400).json({ message: "you dont have any access to add in this facility" });

      // Set facilityId
      facilityId = req.query.facilityId;

    } else {

      // Set facilityId to user's facility
      facilityId = user.facility;

    }

    // Find facility by id
    const facility = await Facility.findById(facilityId);
    if (!facility) return res.status(404).json({ message: "Facility not found" });

    // Array to hold created periods
    const periodsCreated = [];

    // Get periods from request body
    const periods = req.body;

    // Loop through periods and create new Period object for each
    for (const period of periods) {

      // Find level by code
      const level = await Level.findOne({ code: period.level });
      if (!level) return res.status(404).json({ message: "Level not found" });

      // Create new Period object
      const newPeriod = new Period({
        name: period.name,
        code: uuidv4(),
        startDate: period.startDate,
        endDate: period.endDate,
        facility: facility._id,
        level: level._id
      });

      // Add to periodsCreated array
      periodsCreated.push(newPeriod);

      // Add period to level
      level.periods.push(newPeriod._id);
      await level.save();
    }

    // Insert created periods
    const savedPeriods = await Period.insertMany(periodsCreated);

    // Add period ids to facility
    facility.periods.push(savedPeriods.map(per => per._id));
    await facility.save();

    // Return created periods
    res.status(201).json(savedPeriods);

  } catch (error) {
    // Log the error
    console.log(error);
    // return internal server error
    res.status(500).json({ message: "Internal Server Error" });
  }
}
