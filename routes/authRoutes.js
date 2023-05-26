const express = require("express");
const router = express.Router();

const { login, logout, resetPasswordRequest, resetPasswordVerification, refreshAccessToken, resetPassByAdmin } = require('../controllers/authController.js');


//------------------------------------------------------------------------------------------------------------------------------------------POST /api/login
router.post('/login', login);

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



module.exports = router;