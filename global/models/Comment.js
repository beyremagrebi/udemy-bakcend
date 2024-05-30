const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
    postId: { type: mongoose.Types.ObjectId, ref: "Post" },
    content: { type: String },
  },
  { timestamps: true }
);
const Comment = mongoose.model("Comment", commentSchema, "comments", {
  strict: false,
});

module.exports = Comment;
