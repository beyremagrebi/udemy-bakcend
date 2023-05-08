const jwt = require('jsonwebtoken');
const UserRefreshToken = require('../models/UserRefreshToken');

const generateTokens = async (user) => {
    try {
        const payload = { ...user['_doc'] };
        delete payload['password'];
        const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_KEY, { expiresIn: '15m'});
        const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_KEY, { expiresIn: '30d'});

        const userRefreshToken = await UserRefreshToken.findOne({ userId: user['_id']});
        // the user is trying to loggin with an other session so we should log him out from the old device
        // to garante that always only one device at a time is connected to the system
        if (userRefreshToken) await UserRefreshToken.deleteOne({ _id: userRefreshToken['_id'] });

        await new UserRefreshToken({ userId: user['_id'], refreshToken: refreshToken }).save();
        return Promise.resolve({ accessToken, refreshToken });

    } catch (error) {
        return Promise.reject(error);
    }
}

module.exports = generateTokens;