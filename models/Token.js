const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, ref: "user" },
  token: { type: String, required: true },
  // 3600 seconds => expires in one hour
  createdAt: { type: Date, default: Date.now, expires: (Number(process.env.PASSWORD_RESET_LINK_VALIDITY) || 3600) }
});

module.exports = mongoose.model("token", tokenSchema, "tokens", { strict: false });
