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
