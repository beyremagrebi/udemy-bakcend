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
const Facility = require("../../models/Facility");
const Classe = require("../../models/Classe")

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
/**
 * Delete user
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const deleteUser = catchAsyncError(async (req, res, next) => {
  // Extract the userId
  const userId = req.params.userId;
  const { facilityId } = req.params;
  try {
    if (!mongoose.isValidObjectId(facilityId)) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    const user = await User.findById(userId);
    if(!user){

    }
    if(user.role === "student" && user.classe){
      const updatedClasse = await Classe.findByIdAndUpdate(user.classe,{$pull:{students:userId}});
      updatedClasse && await updatedClasse.save();
    }
    await deletedUserFunction(userId);
    // Delete the user from the enterprise
    await Facility.findByIdAndUpdate(
      req.params.facilityId,
      { $pull: { users: userId } },
      { new: true }
    );
    // return success with statusCode 200
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

const deletedUserFunction = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  const userFilePaths = [user.imageUrl, ...user.files].map((filename) =>
    path.resolve("uploads", filename)
  );
  deleteFiles(userFilePaths);
  await user.deleteOne();

  cacheUpdate("DELETE", [{ key: user.email }]);
};
const deletCommercial = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await user.deleteOne();
    cacheUpdate("DELETE", [{ key: user.email }]);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

module.exports = { deleteUser, deletedUserFunction, deletCommercial };
