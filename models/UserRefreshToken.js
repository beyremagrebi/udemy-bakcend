const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  refreshToken: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model(
  "UserRefreshToken",
  userTokenSchema,
  "userrefreshtokens",
  { strict: false }
);
