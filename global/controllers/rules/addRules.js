const Rules = require("../../models/Rules");
const User = require("../../models/User");

/**
 * @function createRules
 * @author Med Aziz Guennichi
 * @description Creates new rules for a specified user.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
exports.createRules = async (req, res) => {
  try {
    const { userId } = req.params; // Extract userId from request parameters
    const user = await User.findById(userId); // Find user by userId

    if (!user) {
      return res.status(404).json({ message: "User not found" }); // Return 404 if user not found
    }

    const newRules = await Rules.create({
      ...req.body, // Spread request body to create new rules
      user: user._id, // Associate rules with the user
    });
    user.rule = newRules._id;
    await user.save();

    return res.status(201).json({ message: "Rules created successfully", data: newRules }); // Return 201 with created rules
  } catch (error) {
    console.error("Error creating rules:", error); // Log error
    return res.status(500).json({ message: "Internal Server Error" }); // Return 500 for server error
  }
};
