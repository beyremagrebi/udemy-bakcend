const path = require("path");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { sendEmail } = require("../../utils/email-sender");
const User = require("../../models/User");
const Subject = require("../../models/Subject");
const { cacheHas, cacheUpdate } = require("../cacheController");
const { userValidator } = require("../../utils/inputValidators");
const Enterprise = require("../../models/Enterprise");
const catchAsyncError = require("../../middlewares/catchAsyncError");
const generatePasswordHashed = require("../../utils/generatePassword");
const { v4: uuidv4 } = require("uuid");
const { default: mongoose } = require("mongoose");
const { deleteFiles } = require("../../utils/fileUtils");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
/**
 * Get one user
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getOneUser = catchAsyncError(async (req, res, next) => {
  // Extract the User Id from the request parameters
  const id = req.params.id;
  const populatePosts = req.query.posts === "true"; // Check if posts=true in the query

  try {
    let query = User.findById(id);

    if (populatePosts) {
      //populate posts, userid of posts and comments of posts
      query = query.populate({
        path: "posts",
        populate: [
          { path: "userId", select: "firstName lastName imageUrl" },
          {
            path: "comments",
            populate: {
              path: "userId",
              select: "firstName lastName imageUrl",
            },
          },
        ],
      });
    }

    const user = await query.exec();

    const { password, ...others } = user._doc;
    res.status(200).json(others);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});
