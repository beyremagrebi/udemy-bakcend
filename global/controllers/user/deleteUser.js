const path = require("path");
const User = require("../../models/User");
const { cacheUpdate } = require("../cacheController");
const catchAsyncError = require("../../../middlewares/catchAsyncError");
const { deleteFiles } = require("../../../utils/fileUtils");
const Facility = require("../../models/Facility");
const Classe = require("../../models/Classe");
const Licence = require("../../models/Licence");
const Parcours = require("../../../faculty/models/Parcours");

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
const deleteUser = catchAsyncError(async (req, res) => {
  // Extract the userId
  const userId = req.params.userId;
  const { facilityId } = req.params;
  try {
    const facility = await Facility.findById(facilityId);
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "student" && user.classe) {
      const updatedClasse = await Classe.findByIdAndUpdate(user.classe, { $pull: { students: userId } });
      updatedClasse && await updatedClasse.save();
    }
    // Find the parcours document where the user is listed and remove the user from the users array
    await Parcours.updateMany(
      { users: userId },
      { $pull: { users: userId } }
    );
    await deletedUserFunction(userId);
    const licence = await Licence.findOne({ enterpriseId: facility.enterpriseId });
    if (licence) {
      licence.remainingUser = licence.remainingUser + 1;
      await licence.save();
    }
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

/**
 * Deletes a user and associated files from the system.
 * If the user belongs to a facility, associated files within the facility directory are also deleted.
 * Finally, updates cache to reflect the deletion of the user.
 * @author Med Aziz Guennichi
 * @param {string} userId - The ID of the user to be deleted.
 * @returns {Promise<void>} - A promise indicating the completion of the deletion process.
 */
const deletedUserFunction = async (userId) => {
  // Find the user by ID and populate associated facility data
  const user = await User.findById(userId).populate("facility");

  // Throw an error if the user does not exist
  if (!user) {
    throw new Error("User not found");
  }

  // Construct an array of file paths associated with the user
  const userFilePaths = [user.imageUrl, ...user.files].map((filename) =>
    path.join(process.env.UPLOADS_FOLDER, filename)
  );

  // If the user is associated with a facility, construct file paths within the facility directory
  if (user.facility) {
    const userEnterpriseFilesPaths = [...user.files].map((filename) =>
      path.join(process.env.UPLOADS_FOLDER, `enterprise-${user.facility.enterpriseId}`, 'storage', filename)
    );
    const userEnterpriseImage = path.join(process.env.UPLOADS_FOLDER, `enterprise-${user.facility.enterpriseId}`, 'images', user.imageUrl);

    // Delete files within the facility directory
    deleteFiles(userEnterpriseFilesPaths);
    deleteFiles(userEnterpriseImage);
  }

  // Delete user files
  deleteFiles(userFilePaths);

  // Delete the user from the database
  await user.deleteOne();

  // Update cache to reflect the deletion of the user
  cacheUpdate("DELETE", [{ key: user.email.toLowerCase() }]);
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
