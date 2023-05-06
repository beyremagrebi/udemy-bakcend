const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userTokenSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, required: true },
    refreshToken: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 30 * 86400} // the refresh token expires in 30 days
});


module.exports = mongoose.model('UserRefreshToken', userTokenSchema);