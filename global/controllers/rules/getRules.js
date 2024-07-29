const Rules = require("../../models/Rules");

/**
 * @function getRulesById
 * @author Med Aziz Guennichi
 * @description Retrieves a rule by its ID from the database and sends it in the response.
 * @param {Object} req - Express request object containing the rule ID in the parameters.
 * @param {Object} res - Express response object used to send the response.
 * @returns {void}
 */
exports.getRulesById = async (req, res) => {
  // Extract the rule ID from the request parameters
  const { id } = req.params;

  try {
    // Attempt to find the rule by its ID in the database
    const rule = await Rules.findById(id);

    // If the rule is not found, send a 404 Not Found response
    if (!rule) return res.status(404).json({ message: "Rule not found" });

    // If the rule is found, send it in the response with a 200 OK status
    res.status(200).json(rule);
  } catch (error) {
    // Log the error to the console for debugging purposes
    console.log(error);

    // Send a 500 Internal Server Error response if an error occurs
    res.status(500).json({ message: "Internal Server Error" });
  }
}
