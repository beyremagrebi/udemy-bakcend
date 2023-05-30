const Enterprise = require("../models/Enterprise");
const Post = require("../models/Posts");
const User = require("../models/User");
const ErrorHandler = require("../utils/ErrorHandler");
const Like = require("../models/Likes");
const Comment = require("../models/Comment");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-post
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

    const newPost = await post.populate({
      path: "userId",
      select: "firstName lastName imageUrl",
    });
    // console.log(newPost);

    res.status(201).json({ message: "Post created successfully", newPost });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-posts/:entrepriseId
exports.getAllPosts = async (req, res, next) => {
  // get all posts
  const { entrepriseId } = req.params;
  try {
    const entreprise = await Enterprise.findById(entrepriseId);
    if (!entreprise) {
      return next(new ErrorHandler("Entreprise not found", 404));
    }

    // Retrieve the posts associated with the enterprise and populate the userId and comments fields
    const posts = await Post.find({ entrepriseId })
      .populate("userId", "firstName lastName imageUrl") // Populate the userId field with name and email
      .populate({
        path: "comments",
        populate: {
          path: "userId",
          select: "firstName lastName imageUrl",
        },
      }); // Populate the comments field and its userId field with name and email

    res.status(200).json({ posts });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/post/:postId
exports.getPost = async (req, res, next) => {
  const { postId } = req.params;

  try {
    const post = await Post.findById(postId)
      .populate("userId", "firstName lastName")
      .populate("entrepriseId", "name")
      .populate({
        path: "comments",
        populate: { path: "userId", select: "firstName lastName" },
      })
      .populate("likes");

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    const commentCount = post.comments.length;
    const likeCount = post.likes.length;

    res.status(200).json({
      post,
      commentCount,
      likeCount,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-post/:postId
exports.updatePost = async (req, res, next) => {
  const { postId } = req.params;
  const { userId } = req.body; // Assuming the requesting user's ID is provided in the request body

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    // Check if the requesting user is the creator of the post
    if (post.userId.toString() !== userId) {
      return next(new ErrorHandler("Unauthorized access", 403));
    }

    const updatedPost = await Post.findByIdAndUpdate(postId, req.body, {
      new: true,
    });

    res
      .status(200)
      .json({ message: "Post updated successfully", post: updatedPost });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-post/:postId
exports.deletePost = async (req, res, next) => {
  const { postId } = req.params;
  const { userId } = req.body;

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    // Check if the requesting user is the creator of the post or an admin
    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    if (post.userId.toString() !== userId && user.role !== "admin") {
      return next(new ErrorHandler("Unauthorized access", 403));
    }

    // Remove the post reference from the user's posts array
    user.posts.pull(postId);
    await user.save();

    // Remove the post reference from the enterprise's posts array
    const enterprise = await Enterprise.findById(post.entrepriseId);
    if (enterprise) {
      enterprise.posts.pull(postId);
      await enterprise.save();
    }

    await post.deleteOne();

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//--------------------------------------------------------------------------------like new
exports.likedPost = async (req, res, next) => {
  const { id } = req.params;
  const { userId } = req.body;
  try {
    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (!post.likes.includes(userId)) {
      await post.updateOne({ $push: { likes: userId } });
      res.status(201).json("Post liked");
    } else {
      await post.updateOne({ $pull: { likes: userId } });
      res.status(200).json("Post Unliked");
    }
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/like
exports.likePost = async (req, res, next) => {
  const { postId, userId } = req.body;

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    // Check if the user has already liked the post
    const existingLike = await Like.findOne({ postId, userId });

    if (existingLike) {
      return next(new ErrorHandler("You have already liked the post", 400));
    }

    // Create a new like
    const like = new Like({
      userId,
      postId,
    });

    await like.save();

    // Add the like to the post's like array
    post.likes.push(like._id);
    await post.save();

    res.status(200).json({ message: "Post liked successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/unlike
exports.unlikePost = async (req, res, next) => {
  const { postId, userId } = req.body;

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    // Check if the user has liked the post
    const like = await Like.findOne({ postId, userId });

    if (!like) {
      return next(new ErrorHandler("You have not liked the post", 400));
    }

    // Remove the like from the post's like array
    post.likes.pull(like._id);
    await post.save();

    // Remove the like document
    await like.deleteOne();

    res.status(200).json({ message: "Post unliked successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/add-comment
exports.addComment = async (req, res, next) => {
  const { postId, userId, content } = req.body;

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return next(new ErrorHandler("Post not found", 404));
    }

    // Create a new comment
    const comment = new Comment({
      userId,
      postId,
      content,
    });

    await comment.save();

    // Add the comment to the post's comments array
    post.comments.push(comment._id);
    await post.save();

    // Push the comment ID to the specific user's comments array
    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }
    user.comments.push(comment._id);
    await user.save();

    res.status(201).json({ message: "Comment added successfully", comment });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/comment/update-comment
exports.updateComment = async (req, res, next) => {
  const { commentId, userId, content } = req.body;

  try {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return next(new ErrorHandler("Comment not found", 404));
    }

    // Check if the user ID matches the user who added the comment
    if (comment.userId.toString() !== userId) {
      return next(new ErrorHandler("Unauthorized access", 401));
    }

    // Update the comment content
    comment.content = content;
    await comment.save();

    res.status(200).json({ message: "Comment updated successfully", comment });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/comment/delete-comment
exports.deleteComment = async (req, res, next) => {
  const { commentId, userId } = req.body;

  try {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return next(new ErrorHandler("Comment not found", 404));
    }

    // Check if the user ID matches the user who added the comment or the user who added the post
    if (
      comment.userId.toString() !== userId &&
      comment.post.userId.toString() !== userId
    ) {
      return next(new ErrorHandler("Unauthorized access", 401));
    }

    // Remove the comment from the post's comments array
    await Post.findByIdAndUpdate(comment.postId, {
      $pull: { comments: commentId },
    });

    // Remove the comment from the user's comments array
    await User.findByIdAndUpdate(comment.userId, {
      $pull: { comments: commentId },
    });

    // Delete the comment
    await comment.deleteOne();

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/posts/get-time-line-posts/:userId/:entrepriseId
exports.getTimelinePosts = async (req, res, next) => {
  // get the friends posts and the admin posts
  const { userId, enterpriseId } = req.params;

  try {
    const loggedInUser = await User.findById(userId);

    if (!loggedInUser) {
      return next(new ErrorHandler("User not found", 404));
    }

    let pipeline = [];

    if (loggedInUser.role === "admin") {
      pipeline = [
        // Match posts belonging to the specified enterprise
        {
          $match: { enterpriseId },
        },
        // Exclude user information from the response
        {
          $project: {
            userId: 0,
          },
        },
      ];
    } else {
      pipeline = [
        // Match posts belonging to the specified user and friends
        {
          $match: {
            $or: [
              { userId: loggedInUser._id },
              { userId: { $in: loggedInUser.friends } },
              { "user.role": loggedInUser.role === "admin" },
            ],
            enterpriseId,
          },
        },
        // Lookup users with the role "admin"
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
          },
        },
        // Unwind the user array
        {
          $unwind: "$user",
        },
        // Include posts of users with the role "admin"
        {
          $match: {
            $or: [
              { "user.role": "admin" },
              { userId: loggedInUser._id },
              { userId: { $in: loggedInUser.friends } },
            ],
          },
        },
        // Exclude user information from the response
        {
          $project: {
            userId: 0,
            "user.password": 0,
            "user.email": 0,
            "user.phoneNumber": 0,
            "user.address": 0,
            "user.imageUrl": 0,
            "user.enterprise": 0,
            "user.siteWeb": 0,
            "user.datePaiement": 0,
            "user.dateProchainPaiment": 0,
            "user.montant": 0,
            "user.referenceFacture": 0,
            "user.etat": 0,
            "user.responsable": 0,
            "user.city": 0,
            "user.cin": 0,
            "user.bank": 0,
            "user.cnssNumber": 0,
            "user.firstLogin": 0,
            "user.rib": 0,
            "user.posts": 0,
            "user.comments": 0,
            "user.invitations": 0,
            "user.friends": 0,
          },
        },
      ];
    }

    // Lookup comments for each post
    pipeline.push({
      $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "postId",
        as: "comments",
      },
    });

    // Lookup likes for each post
    pipeline.push({
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "postId",
        as: "likes",
      },
    });

    // Sort the posts by createdAt in descending order
    pipeline.push({ $sort: { createdAt: -1 } });

    const timelinePosts = await Post.aggregate(pipeline);

    // Fetch posts belonging to admins separately
    adminPost = await Post.find(enterpriseId, {
      "user.role": loggedInUser.role === "admin" && "admin",
    })
      .populate("comments")
      .populate("likes")
      .populate({
        path: "userId",
        select: "firstName lastName role",
      })
      .sort({ createdAt: -1 })
      .exec();

    console.log(adminPost);

    const mergedPosts = [...timelinePosts, ...adminPost];

    // Create an array to store unique posts
    const uniquePosts = mergedPosts.reduce((acc, post) => {
      // Check if the post already exists in the accumulator array
      const existingPost = acc.find(
        (p) => p._id.toString() === post._id.toString()
      );
      // If the post does not exist, add it to the accumulator array
      if (!existingPost) {
        acc.push(post);
      }
      // Return the updated accumulator for the next iteration
      return acc;
    }, []);

    res.status(200).json(uniquePosts);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
