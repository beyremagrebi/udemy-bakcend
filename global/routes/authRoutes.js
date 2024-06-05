const express = require("express");
const router = express.Router();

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
    loginDesktopApp
} = require('../controllers/authController.js');

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/login
router.post('/login', login);
router.post('/login-desktop-app', loginDesktopApp);

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/logout
router.delete('/logout', logout);

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/refresh-token
router.get('/refresh-token', refreshAccessToken);

//------------------------------------------------------------------------------------------------------------------------------------------PATCH /api/reset-password-by-admin
router.patch('/reset-password-by-admin/:userId', resetPassByAdmin);

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password
router.post('/reset-password', resetPasswordRequest);

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password/:userId/:token
router.post('/reset-password/:userId/:token', resetPasswordVerification);

router.post('/check-is-first-login', checkIsFirstLogin);

router.post('/send-sign-in-verification-otp', sendSignInVerification);

router.post('/set-password-and-login', setPasswordAndLogin);

module.exports = router;
