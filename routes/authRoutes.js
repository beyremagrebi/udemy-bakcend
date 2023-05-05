const express = require("express");
const router = express.Router();

const { login, resetPasswordRequest, resetPasswordVerification } = require('../controllers/authController.js');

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

router.post('/reset-password', resetPasswordRequest);

router.post('/reset-password/:userId/:token', resetPasswordVerification);



module.exports = router;