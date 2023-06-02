const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
    entrepriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    description: { type: String },
    image: { type: String },
    comments: [{ type: mongoose.Types.ObjectId, ref: "Comment" }],
    likes: [{ type: mongoose.Types.ObjectId, ref: "Like" }],
  },
  { timestamps: true }
);

const Post = mongoose.model("Post", postSchema, "posts", { strict: false });
module.exports = Post;
