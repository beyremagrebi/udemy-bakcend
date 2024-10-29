const User = require("../../models/User");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
/**
 * Get details of a single user.
 * 
 * The password is stripped from the returned user object.
 * @author Med Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getOneUser = async (req, res) => {

  // Get user ID from request parameters
  const userId = req.params.id;

  try {

    // Start query to get user by ID
    let query = User.findById(userId).populate([
      {
        path:"parcour",
        populate:[{
          path:"niveau"
        }]
      }
    ]);

    console.log("here")

    // Execute query
    const user = await query.exec();

    // Omit sensitive fields from response

    const { password, ...userData } = user._doc; // eslint-disable-line

    // Send response
    res.status(200).json(userData);

  } catch (error) {
    
    // Log errors
    console.log(error);

    // Handle errors
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};
