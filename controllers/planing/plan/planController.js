const PlanningHelper = require("./planHelper");

// Instantiate a PlanningHelper for utility functions
const planningHelper = new PlanningHelper();

/**
 * ------------------------------------------------------------------------------------------------------------------------- POST /add-planing/:classeCode
 * Controller function to add planning to a class.
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.addPlanning = async (req, res) => {
  const { classeCode } = req.params;

  // Call the addPlanning method of the planningHelper to add planning to the class
  const result = await planningHelper.addPlanning(classeCode, req.body);

  // Send a response with the appropriate status code and either the saved planning data or an error message
  res.status(result.status).json(result.success ? result.data : { message: result.message });
};
/**
 * ------------------------------------------------------------------------------------------------------------------------- GET /all-planings/:facilityId
 * Controller function to retrieve all planings associated with a facility.
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.getAllPlanings = async (req, res) => {
  // Extract facilityId from request parameters
  const { facilityId } = req.params;

  try {
    // Call the getAllPlanings method of the planningHelper to retrieve all planings associated with the facility
    const result = await planningHelper.getAllPlanings(facilityId);

    // Send a 200 response with the retrieved planings
    res.status(200).json(result);
  } catch (error) {
    // Log errors and send a 500 Internal Server Error response
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

