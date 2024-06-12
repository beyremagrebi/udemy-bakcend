const jwt = require('jsonwebtoken');
const UserRefreshToken = require('../global/models/UserRefreshToken');

const generateTokens = async (user) => {
  try {
    const payload = { ...user['_doc'] };
    delete payload['password'];
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_KEY, { /* expiresIn: (process.env.JWT_REFRESH_KEY_EXPIN || '15m')  */ });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_KEY);

    const userRefreshToken = await UserRefreshToken.findOne({ userId: user['_id'] });
    if (userRefreshToken) {
      return Promise.resolve({ accessToken, refreshToken: userRefreshToken.refreshToken });
    } else {
      await new UserRefreshToken({ userId: user['_id'], refreshToken: refreshToken }).save();
      return Promise.resolve({ accessToken, refreshToken });
    }

    // if (userRefreshToken) {
    //     // in case that the user for any reasean relogin we should check if he have already an active refresh token
    //     // and if this is the case we should invalid the old refresh token by deleting him and recreate a new refresh token
    //     await UserRefreshToken.deleteOne({ _id: userRefreshToken['_id'] });
    // }



  } catch (error) {
    return Promise.reject(error);
  }
}

module.exports = generateTokens;
