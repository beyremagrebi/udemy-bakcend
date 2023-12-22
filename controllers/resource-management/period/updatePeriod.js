const PeriodHelper = require("./helper/periodHelper");

// Instantiate a PeriodHelper for utility functions
const periodHelper = new PeriodHelper();

/**
 * @author Med Aziz Guennichi
 * Controller function to update a period based on its code.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.updatePeriod = async (req, res) => {
  const { code } = req.params;
  const updateData = req.body;

  try {
    // Update the period based on its code with the provided update data
    const updatedPeriod = await periodHelper.updatePeriodByCode(code, updateData);

    // Send a 200 response with the updated period
    res.status(200).json(updatedPeriod);
  } catch (error) {
    // Log errors and send a 404 Not Found response if the period is not found
    console.log(error);
    res.status(404).json({ message: "Period not found" });
  }
};

/**
 * @author Med Aziz Guennichi
 * Controller function to update the level of a period based on its code.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.updatePeriodLevel = async (req, res) => {
  const { code } = req.params;
  const { level } = req.body;

  try {
    // Update the level of the period based on its code with the provided new level code
    const result = await periodHelper.updatePeriodLevelByCode(code, level);

    // Send a 200 response with the result
    res.status(200).json(result);
  } catch (error) {
    // Log errors and send a 404 Not Found response if the period is not found
    console.log(error);
    res.status(404).json({ message: "Period not found" });
  }
};
