const PeriodHelper = require("./helper/periodHelper");

/**
 * @author Med Aziz Guennichi
 * Controller function to delete a period based on its code.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.deletePeriod = async (req, res) => {
  const { code } = req.params;

  // Instantiate a PeriodHelper for utility functions
  const periodHelper = new PeriodHelper();

  // Call the deletePeriodByCode method to delete the period
  const result = await periodHelper.deletePeriodByCode(code);

  // Check if there is an error in the result
  if (result.error) {
    // If there is an error, send a response with the error message and status code
    return res.status(result.status).json({ message: result.error });
  }

  // If the operation is successful, send a response with the success message and status code
  res.status(result.status).json({ message: result.message });
};
