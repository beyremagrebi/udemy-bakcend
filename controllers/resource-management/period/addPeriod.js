const Facility = require("../../../models/Facility");
const Period = require("../../../models/Period");
const PeriodHelper = require("./helper/periodHelper");

/**
 * @author Med Aziz Guennichi
 * Controller function to handle the addition of periods to a facility.
 *
 * 1. Retrieves the user and facility ID using the PeriodHelper's getFacilityId method.
 * 2. Fetches the facility document based on the obtained facility ID.
 * 3. If the facility is not found, sends a 404 response.
 * 4. Creates new period documents using the PeriodHelper's createPeriods method.
 * 5. Inserts the created periods into the database using the Period model.
 * 6. Updates the facility and its associated levels with the saved periods using the PeriodHelper's updateFacilityAndLevels method.
 * 7. Sends a 201 response with the saved period documents.
 * 8. Handles errors by logging them and sending a 500 Internal Server Error response.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.addPeriod = async (req, res) => {
  try {
    // Instantiate a PeriodHelper for utility functions
    const periodHelper = new PeriodHelper();

    // Retrieve the user and facility ID
    const user = req.user;
    const facilityId = await periodHelper.getFacilityId(req, user);

    // Fetch the facility document based on the obtained facility ID
    const facility = await Facility.findById(facilityId);

    // If the facility is not found, send a 404 response
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // Create new period documents based on the request body and the facility
    const periodsCreated = await periodHelper.createPeriods(req.body, facility);

    // Insert the created periods into the database
    const savedPeriods = await Period.insertMany(periodsCreated);

    // Update the facility and its associated levels with the saved periods
    await periodHelper.updateFacilityAndLevels(facility, savedPeriods);

    // Send a 201 response with the saved period documents
    res.status(201).json(savedPeriods);

  } catch (error) {
    // Log errors and send a 500 Internal Server Error response
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
