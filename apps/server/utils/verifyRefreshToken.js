const jwt = require('jsonwebtoken');
const UserRefreshToken = require('../global/models/UserRefreshToken');

const verifyRefreshToken = (refreshToken) => {
    const privateKey = process.env.JWT_REFRESH_KEY;

    return new Promise((resolve, reject) => {

        UserRefreshToken.findOne({ refreshToken: refreshToken })
        .then((userRefreshToken) => {

            if(!userRefreshToken) {
                return reject({ error: true, message: "Invalid refresh token"});
            }

            jwt.verify(userRefreshToken['refreshToken'], privateKey, (error, tokenDetails) => {
                if (error) {
                    return reject({ error: true, message: "Invalid refresh token"});
                }

                const payload = { ...tokenDetails };
                delete payload['iat'];
                delete payload['exp'];

                resolve({
                    payload,
                    error: false,
                    message: "Valid refresh token"
                })
            });

        }).catch((error) => {
            console.log(error.message);
            return reject({ message: 'Internal Server Error' });
        });
    })
}

module.exports = verifyRefreshToken;