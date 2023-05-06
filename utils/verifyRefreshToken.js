const jwt = require('jsonwebtoken');
const UserRefreshToken = require('../models/UserRefreshToken');

const verifyRefreshToken = (refreshToken) => {
    const privateKey = process.env.JWT_REFRESH_KEY;

    return new Promise((resolve, reject) => {

        // error to be fixed : MongooseError: Model.findOne() no longer accepts a callback...
        UserRefreshToken.findOne({ refreshToken: refreshToken }, (error, doc) => {
            if(!doc) {
                return reject({ error: true, message: "Invalid refresh token "});
            }

            jwt.verify(refreshToken, privateKey, (error, tokenDetails) => {
                if (error) {
                    return reject({ error: true, message: "Invalid refresh token"});
                }
                resolve({
                    tokenDetails,
                    error: false,
                    message: "Valid refresh token"
                })
            })
        })
    })
}

module.exports = verifyRefreshToken;