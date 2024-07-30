const Rules = require("../../models/Rules");

/**
 * @function updateRules
 * @author Med Aziz Guennichi
 * @description Updates a rule by its ID with the provided data and sends the updated rule in the response.
 * @param {Object} req - Express request object containing the rule ID in the parameters and the update data in the body.
 * @param {Object} res - Express response object used to send the response.
 * @returns {void}
 */
exports.updateRules = async (req, res) => {
  // Extract the rule ID from the request parameters
  const { id } = req.params;

  try {
    // Attempt to find the rule by its ID and update it with the data from the request body
    const rule = await Rules.findByIdAndUpdate(id, { $set: req.body }, { new: true });

    // Send the updated rule in the response with a 200 OK status
    res.status(200).json(rule);
  } catch (error) {
    // Log the error to the console for debugging purposes
    console.log(error);

    // Send a 500 Internal Server Error response if an error occurs
    res.status(500).json({ message: "Internal Server Error" });
  }
}
