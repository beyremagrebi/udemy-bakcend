const Enterprise = require("../../models/Enterprise");
const User = require("../../models/User");
const { sendMailToGolangServer } = require("../../../utils/email-sender");
const jwt = require("jsonwebtoken");

/**
 * @author Med Aziz Guennichi
 * @param {string} userId - The ID of the user to reset password for
 * Creates a password reset link and emails it to the user.
 * Looks up the user by ID, generates a JWT token with the user's ID and email,
 * constructs a URL with the token, and sends an email containing the link.
 *
 * The link directs the user to a front-end password reset page.
 *
 * Throws errors if the user is not found or if sending the email fails.
 */
exports.createChangePasswordLink = async (userId) => {

  try {
    // Lookup user by ID
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    // Generate signed JWT token with user ID and email
    const activation = activationToken(user.email, user._id);
    // Construct password reset url with token
    const url = `${process.env.FRONT_BASE_URL}set-password?token=${activation}`;
    await sendMailToGolangServer({
      to: user.email, subject: "Change Password", user, url, mailType: "set-password"
    })

  } catch (error) {
    throw new Error(error);
  }

};
/**
 * @author Med Aziz Guennichi
 * Generates a JWT token for activating a user account.
 * Signs a token with the user's email and ID,
 * using the JWT_ACCESS_KEY secret.
 * Sets the token to expire in 24 hours.
*/

const activationToken = (userEmail, userId) => {
  const token = jwt.sign({ userId, userEmail }, process.env.JWT_ACCESS_KEY, { expiresIn: "7d" });
  return token;
}

exports.checkForTheRemainingUsers = async (enterpriseId) => {
  try {
    const enterprise = await Enterprise.findById(enterpriseId).populate("facilities licenceId");
    if (!enterprise) {
      return false
    }
    let remainingUser = 0;
    enterprise.facilities.forEach(facility => {
      remainingUser += facility.users.length;
    });
    if (remainingUser >= enterprise.licenceId.remainingUser) return false;
    return true;
  } catch (error) {
    throw new Error(error);
  }
}

exports.generateUniqueNumber = async () => {
  let uniqueNumber
  let isUnique = false
  while (!isUnique) {
    uniqueNumber = Math.floor(100000000 + Math.random() * 900000000) // Generate 9-digit number
    const existingUser = await User.findOne({ uniqueNumber })
    if (!existingUser) {
      isUnique = true
    }
  }
  return uniqueNumber
}