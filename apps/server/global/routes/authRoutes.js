const rm = new (require("../../utils/RouteManager.js"))(false)

const {
  login,
  logout,
  resetPasswordRequest,
  resetPasswordVerification,
  refreshAccessToken,
  resetPassByAdmin,
  checkIsFirstLogin,
  sendSignInVerification,
  setPasswordAndLogin,
  loginDesktopApp,
  checkUserForTheFacilities,
  customLoginForUsersWithSameEmail
} = require("../controllers/authController.js");
const { resetPasswordVerification: resetPasswordWithLink } = require("../controllers/user/updateUser.js");
const {
  updateFcmTokenOfUser,
} = require("../controllers/user/updateFcmToken.js")

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/login
rm.post("/login", login)
rm.post("/login-desktop-app", loginDesktopApp)
rm.post("/check-user-facilities", checkUserForTheFacilities);
rm.post("/custom-login-for-users-with-same-email", customLoginForUsersWithSameEmail);
//------------------------------------------------------------------------------------------------------------------------------------------POST /api/logout
rm.delete("/logout", logout)

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/refresh-token
rm.post("/refresh-token", refreshAccessToken)

//------------------------------------------------------------------------------------------------------------------------------------------PATCH /api/reset-password-by-admin
rm.patch("/reset-password-by-admin/:userId", resetPassByAdmin)

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password
rm.post("/reset-password", resetPasswordRequest)

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password/:userId/:token
rm.post("/reset-password/:userId/:token", resetPasswordVerification)

rm.post("/check-is-first-login", checkIsFirstLogin)

rm.post("/send-sign-in-verification-otp", sendSignInVerification)

rm.post("/set-password-and-login", setPasswordAndLogin)
rm.put("/create-password/:activation_Token", resetPasswordWithLink)
// FCM UPDATES FOR NOTIFICATION
rm.patch("/update-fcm-token/:userId", updateFcmTokenOfUser)


module.exports = rm
