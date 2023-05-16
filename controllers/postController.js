const Enterprise = require("../models/Enterprise");
const Post = require("../models/Posts");
const User = require("../models/User");
const ErrorHandler = require("../utils/ErrorHandler");

exports.createPost = async (req, res, next) => {
  try {
    // Get the user ID from the request (you can customize how you retrieve this)
    const userId = req.body.userId;
    const entrepriseId = req.body.entrepriseId;

    const entreprise = await Enterprise.findById(entrepriseId);

    if (!entreprise) {
      return res.status(404).json({ message: "Entreprise not found" });
    }

    // Get the user object from the database
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Create the post using the provided data
    const post = new Post({
      userId: userId,
      entrepriseId: entrepriseId,
      description: req.body.description,
      image: req.body.image,
    });

    await post.save();

    // Add the post to the user's posts array
    user.posts.push(post._id);
    entreprise.posts.push(post._id);
    await user.save();

    res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
