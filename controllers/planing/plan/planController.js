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
  const { professorId } = req.params;

  // Call the addPlanning method of the planningHelper to add planning to the class
  const result = await planningHelper.addPlanning(professorId, req.body);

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

/**
 * ------------------------------------------------------------------------------------------------------------------------- GET /planing/:planingId
 * Controller function to handle the retrieval of a single planning document by its ID.
 * 1. Attempts to retrieve a planning document based on the provided planing ID using the `getOnePlaning` helper function.
 * 2. If successful, sends a JSON response with the retrieved planning data and the corresponding HTTP status code.
 * 3. If an error occurs during the process, logs the error, and sends a JSON response with an error message and the corresponding HTTP status code.
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.getOnePlaning = async (req, res) => {
  try {
    // Extracts the planing ID from the request parameters
    const { planingId } = req.params;

    // Calls the helper function to retrieve the planning document by its ID
    const result = await planningHelper.getOnePlaning(planingId);

    // Sends a JSON response with the retrieved planning data and the corresponding HTTP status code
    res.status(result.status).json(result.data);
  } catch (error) {
    // Logs errors, and sends a JSON response with an error message and the corresponding HTTP status code
    console.log(error);
    res.status(error.status || 500).json({ message: error.message || "Internal Server Error" });
  }
};

/**
 * ------------------------------------------------------------------------------------------------------------------------- PATCH /update-planing/:planingId
 * Controller function to handle the update of a planning document by its ID.
 * 1. Attempts to update the planning document based on the provided planing ID and updated data using the `updatePlaning` helper function.
 * 2. If successful, sends a JSON response with a success message and the corresponding HTTP status code.
 * 3. If an error occurs during the process, logs the error, and sends a JSON response with an error message and the corresponding HTTP status code.
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.updatePlaning = async (req, res) => {
  try {
    // Extracts the planing ID from the request parameters
    const { planingId } = req.params;

    // Calls the helper function to update the planning document by its ID with the provided updated data
    const result = await planningHelper.updatePlaning(planingId, req.body);

    // Sends a JSON response with a success message and the corresponding HTTP status code
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    // Logs errors and sends a JSON response with an error message and the corresponding HTTP status code
    console.log(error);
    res.status(error.status || 500).json({ message: error.message || "Internal Server Error" });
  }
};

/**
 * ------------------------------------------------------------------------------------------------------------------------- DELETE /delete-planing/:planingId
 * Controller function to handle the deletion of a planning document by its ID.
 * 1. Attempts to delete the planning document based on the provided planing ID using the `deletePlaning` helper function.
 * 2. If successful, sends a JSON response with a success message and the corresponding HTTP status code.
 * 3. If an error occurs during the process, logs the error, and sends a JSON response with an error message and the corresponding HTTP status code.
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.deletePlaning = async (req, res) => {
  try {
    // Extracts the planing ID from the request parameters
    const { planingId } = req.params;

    // Calls the helper function to delete the planning document by its ID
    const result = await planningHelper.deletePlaning(planingId);

    // Sends a JSON response with a success message and the corresponding HTTP status code
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    // Logs errors and sends a JSON response with an error message and the corresponding HTTP status code
    console.log(error);
    res.status(error.status || 500).json({ message: error.message || "Internal Server Error" });
  }
};

