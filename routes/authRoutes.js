const express = require("express");
const router = express.Router();

const { login, resetPasswordRequest, resetPasswordVerification, refreshAccessToken } = require('../controllers/authController.js');

/**
 * @swagger
 * /api/login:
 *  post:
 *      summary: login the users
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      properties:
 *                          email:
 *                              type: string
 *                          password:
 *                              type: string
 *      responses:
 *          200:
 *              description: logged in successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              message:
 *                                  type: string
 *                              accessToken:
 *                                  type: string
 *  
 *          500:
 *              description: server error
 *              
 * 
 */
router.post('/login', login);


// https://dev.to/cyberwolves/jwt-authentication-with-access-tokens-refresh-tokens-in-node-js-5aa9
router.get('/refresh-token', refreshAccessToken);

router.post('/reset-password', resetPasswordRequest);

router.post('/reset-password/:userId/:token', resetPasswordVerification);



module.exports = router;