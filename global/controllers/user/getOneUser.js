const User = require("../../models/User");
const catchAsyncError = require("../../../middlewares/catchAsyncError");


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
/**
 * Get details of a single user.
 * 
 * This endpoint gets a user by ID from the database. It supports populating the user's posts, 
 * post authors, and comment authors by passing "posts=true" in the query string.
 * 
 * The password is stripped from the returned user object.
 * @author Med Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getOneUser = catchAsyncError(async (req, res) => {

  // Get user ID from request parameters
  const userId = req.params.id;

  // Check if client requested populated posts
  const populatePosts = req.query.posts === 'true';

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

    // If posts are to be populated:
    if (populatePosts) {

      // Populate posts array with additional data
      query = query.populate({
        path: 'posts',
        populate: [
          {
            path: 'userId',
            select: 'firstName lastName imageUrl'
          },
          {
            path: 'comments',
            populate: {
              path: 'userId',
              select: 'firstName lastName imageUrl'
            }
          }
        ]
      });

    }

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

});
