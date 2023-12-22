const PeriodHelper = require("./helper/periodHelper");

// Instantiate a PeriodHelper for utility functions
const periodHelper = new PeriodHelper();

/**
 * @author Med Aziz Guennichi
 * Controller function to retrieve all periods associated with a facility.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.getAllPeriods = async (req, res) => {
  const { facilityId } = req.params;
  try {
    // Retrieve all periods associated with the specified facility
    const periods = await periodHelper.getAllPeriods(facilityId);

    // Send a 200 response with the retrieved periods
    res.status(200).json(periods);
  } catch (error) {
    // Log errors and send a 500 Internal Server Error response
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @author Med Aziz Guennichi
 * Controller function to retrieve all periods associated with a given level.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.getAllPeriodsByLevel = async (req, res) => {
  const { levelCode } = req.params;
  try {
    // Retrieve all periods associated with the specified level
    const periods = await periodHelper.getAllPeriodsByLevel(levelCode);

    // Send a 200 response with the retrieved periods
    res.status(200).json(periods);
  } catch (error) {
    // Log errors and send a 500 Internal Server Error response
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @author Med Aziz Guennichi
 * Controller function to retrieve a single period based on its code.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
exports.getOnePeriod = async (req, res) => {
  const { code } = req.params;
  try {
    // Retrieve a single period based on its code
    const period = await periodHelper.getOnePeriodByCode(code);

    // Send a 200 response with the retrieved period
    res.status(200).json(period);
  } catch (error) {
    // Log errors and send a 404 Not Found response if the period is not found
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
