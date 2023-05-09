const express = require("express");
const router = express.Router();

const { login, resetPasswordRequest, resetPasswordVerification, refreshAccessToken } = require('../controllers/authController.js');


router.post('/login', login);


// https://dev.to/cyberwolves/jwt-authentication-with-access-tokens-refresh-tokens-in-node-js-5aa9
router.get('/refresh-token', refreshAccessToken);

router.post('/reset-password', resetPasswordRequest);

router.post('/reset-password/:userId/:token', resetPasswordVerification);



module.exports = router;