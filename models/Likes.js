const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User" },
  postId: { type: mongoose.Types.ObjectId, ref: "Post" },
});

const Like = mongoose.model("Like", likeSchema);
module.exports = Like;
