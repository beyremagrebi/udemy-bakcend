const Enterprise = require("../models/Enterprise");
const Post = require("../models/Posts");
const User = require("../models/User");
const ErrorHandler = require("../utils/ErrorHandler");
const Like = require("../models/Likes");
const Comment = require("../models/Comment");
const path = require("path");
const { getVideoDuration, deleteFile } = require("../utils/fileUtils");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-post
/**
 * Create a new post.
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The HTTP response.
 */
exports.createPost = async(req, res, next) => {
    try {
        // Get the user ID from the request
        const userId = req.body.userId;
        const entrepriseId = req.body.entrepriseId;

        // Find the entreprise by ID
        const entreprise = await Enterprise.findById(entrepriseId);
        if (!entreprise) {
            return res.status(404).json({ message: "Entreprise not found" });
        }

        // Get the user object from the database
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Get the file information
        const file = req.file;
        if (!file) {
            const post = new Post({
                userId: userId,
                entrepriseId: entrepriseId,
                description: req.body.description,
            });
            await post.save();
            user.posts.push(post._id);
            entreprise.posts.push(post._id);
            await user.save();
            // Populate the new post with the user information
            const newPost = await post.populate({
                path: "userId",
                select: "firstName lastName imageUrl",
            });

            // Return success response with new post data
            return res
                .status(201)
                .json({ message: "Post created successfully", newPost });
        }

        // Handle image upload
        if (file.mimetype.startsWith("image/")) {
            const filename = path.basename(req.file.filename);
            const fileUrl = path.join(filename);

            // Create the post using the provided data
            const post = new Post({
                userId: userId,
                entrepriseId: entrepriseId,
                description: req.body.description,
                image: fileUrl,
            });

            // Save the post to the database
            await post.save();

            // Add the post to the user's posts array
            user.posts.push(post._id);

            // Add the post to the entreprise's posts array
            entreprise.posts.push(post._id);

            // Save the user to the database
            await user.save();

            // Populate the new post with the user information
            const newPost = await post.populate({
                path: "userId",
                select: "firstName lastName imageUrl",
            });

            // Return success response with new post data
            res.status(201).json({ message: "Post created successfully", newPost });
        }

        // Handle video upload
        if (file.mimetype.startsWith("video/")) {
            const video = file.path;

            // Get the duration of the video
            const duration = await getVideoDuration(video);
            const videoName = path.basename(req.file.filename);

            // Check if the video duration exceeds 15 seconds
            if (duration > 15) {
                // Delete the uploaded video file
                deleteFile(video);
                return res
                    .status(400)
                    .json({ message: "Video duration exceeds 15 seconds" });
            }

            // Create the post using the provided data
            const post = new Post({
                userId: userId,
                entrepriseId: entrepriseId,
                description: req.body.description,
                image: videoName,
            });

            // Save the post to the database
            await post.save();

            // Add the post to the user's posts array
            user.posts.push(post._id);

            // Add the post to the entreprise's posts array
            entreprise.posts.push(post._id);

            // Save the user to the database
            await user.save();

            // Populate the new post with the user information
            const newPost = await post.populate({
                path: "userId",
                select: "firstName lastName imageUrl",
            });

            // Return success response with new post data
            res.status(201).json({ message: "Post created successfully", newPost });
        }
    } catch (error) {
        // Handle errors
        return next(new ErrorHandler(error.message, 500));
    }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-posts/:entrepriseId
/**
 * Retrieves all posts associated with a given enterprise and populates the userId and comments fields
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} - The JSON object containing the posts associated with the enterprise
 */
exports.getAllPosts = async(req, res, next) => {
    // Get the enterprise ID from the request parameters
    const { entrepriseId } = req.params;
    try {
        // Find the enterprise by ID
        const entreprise = await Enterprise.findById(entrepriseId);
        // If the enterprise is not found, return an error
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
        // Return the posts in a JSON object
        res.status(200).json({ posts });
    } catch (error) {
        // If there is an error, return an error response
        return next(new ErrorHandler(error.message, 500));
    }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/post/:postId
/**
 * Get a single post by ID
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} The post, comment count, and like count in JSON format
 */
exports.getPost = async(req, res, next) => {
    const { postId } = req.params;

    try {
        const post = await Post.findById(postId)
            .populate("userId", "firstName lastName") // Populates the user field with their first and last name.
            .populate({
                path: "comments", // Populates the comments field.
                populate: { path: "userId", select: "firstName lastName imageUrl" }, // Populates the user field of each comment with their first and last name.
            });

        if (!post) {
            return next(new ErrorHandler("Post not found", 404)); // Throws an error if no post is found.
        }

        const commentCount = post.comments.length; // Counts the number of comments.
        const likeCount = post.likes.length; // Counts the number of likes.

        res.status(200).json({
            post,
            commentCount,
            likeCount,
        }); // Returns the post object, along with its comment and like count.
    } catch (error) {
        return next(new ErrorHandler(error.message, 500)); // Throws a server error if the request fails.
    }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-post/:postId
/**
 * Updates a post with the provided ID if the requesting user is the creator of the post
 * @author Aziz guennichi
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next middleware function
 * @returns {Object} - The updated post object
 */
exports.updatePost = async(req, res, next) => {
    const { postId } = req.params;
    const { userId } = req.body; // Assuming the requesting user's ID is provided in the request body

    try {
        const post = await Post.findById(postId);
        // Check if post exists
        if (!post) {
            return next(new ErrorHandler("Post not found", 404));
        }

        // Check if the requesting user is the creator of the post
        if (post.userId.toString() !== userId) {
            return next(new ErrorHandler("Unauthorized access", 403));
        }
        // Update the post and return the updated post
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
/**
 * Deletes a post.
 * @author Aziz guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 * @returns {Promise<void>}
 */
exports.deletePost = async(req, res, next) => {
    const { postId } = req.params;
    const { userId } = req.body;

    try {
        // Find the post to be deleted
        const post = await Post.findById(postId);

        if (!post) {
            // If post not found, return 404 error
            return next(new ErrorHandler("Post not found", 404));
        }

        // Check if the requesting user is the creator of the post or an admin
        const user = await User.findById(userId);
        if (!user) {
            // If user not found, return 404 error
            return next(new ErrorHandler("User not found", 404));
        }

        if (post.userId.toString() !== userId && user.role !== "admin") {
            // If user is not the creator of the post or an admin, return 403 error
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
        // Delete the post from the database
        await post.deleteOne();
        // Return success response
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        // If there is an error, return 500 error
        return next(new ErrorHandler(error.message, 500));
    }
};

//--------------------------------------------------------------------------------like new
exports.likedPost = async(req, res, next) => {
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
exports.likePost = async(req, res, next) => {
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
exports.unlikePost = async(req, res, next) => {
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
exports.addComment = async(req, res, next) => {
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

        const newComment = await comment.populate({
            path: "userId",
            select: "firstName lastName imageUrl",
        });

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

        res.status(201).json({ message: "Comment added successfully", newComment });
    } catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
};
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/comment/update-comment
exports.updateComment = async(req, res, next) => {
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
exports.deleteComment = async(req, res, next) => {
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
exports.getTimelinePosts = async(req, res, next) => {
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