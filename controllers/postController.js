const Enterprise = require("../models/Enterprise");
const Post = require("../models/Posts");
const User = require("../models/User");
const Like = require("../models/Likes");
const Comment = require("../models/Comment");
const path = require("path");
const { getVideoDuration, deleteFile } = require("../utils/fileUtils");
const sendNotificationToUser = require("../utils/notificationsService");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-post
/**
 * Create a new post.
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The HTTP response.
 * @throws {Error}  Handles any error occurred during execution.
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
        res.status(500).json({ message: "Internal server error", error: error });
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
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllPosts = async(req, res, next) => {
    // Get the enterprise ID from the request parameters
    const { entrepriseId } = req.params;
    try {
        // Find the enterprise by ID
        const entreprise = await Enterprise.findById(entrepriseId);
        // If the enterprise is not found, return an error
        if (!entreprise) {
            return res.status(404).json({ message: "Entreprise not found" });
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
        res.status(500).json({ message: "Internal server error", error: error });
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
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getPost = async(req, res, next) => {
    const { postId } = req.params;

    try {
        const post = await Post.findById(postId)
            .populate("userId", "firstName lastName imageUrl") // Populates the user field with their first and last name.
            .populate({
                path: "comments", // Populates the comments field.
                populate: { path: "userId", select: "firstName lastName imageUrl" }, // Populates the user field of each comment with their first and last name.
            });

        if (!post) {
            return res.status(404).json({ message: "Post not found" }); // Throws an error if no post is found.
        }

        const commentCount = post.comments.length; // Counts the number of comments.
        const likeCount = post.likes.length; // Counts the number of likes.

        res.status(200).json({
            post,
            commentCount,
            likeCount,
        }); // Returns the post object, along with its comment and like count.
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error }); // Throws a server error if the request fails.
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
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updatePost = async(req, res, next) => {
    const { postId } = req.params;
    const { userId } = req.body; // Assuming the requesting user's ID is provided in the request body

    try {
        const post = await Post.findById(postId);
        // Check if post exists
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if the requesting user is the creator of the post
        if (post.userId.toString() !== userId) {
            return res.status(403).json({ message: "Unauthorized access" });
        }
        // Update the post and return the updated post
        const updatedPost = await Post.findByIdAndUpdate(postId, req.body, {
            new: true,
        });

        res
            .status(200)
            .json({ message: "Post updated successfully", post: updatedPost });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error });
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
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.deletePost = async(req, res, next) => {
    const { postId } = req.params;
    const { userId } = req.body;

    try {
        // Find the post to be deleted
        const post = await Post.findById(postId);

        if (!post) {
            // If post not found, return 404 error
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if the requesting user is the creator of the post or an admin
        const user = await User.findById(userId);
        if (!user) {
            // If user not found, return 404 error
            return res.status(404).json({ message: "User not found" });
        }

        if (post.userId.toString() !== userId && user.role !== "admin") {
            // If user is not the creator of the post or an admin, return 403 error
            return res.status(403).json({ message: "Unauthorized access" });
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
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

/**
 * Handles POST requests to like or unlike a post
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.likedPost = async(req, res, next) => {
    const { id } = req.params; // Get post ID from URL parameter
    const { userId } = req.body; // Get user ID from request body
    try {
        // Check if the user exists
        const user = await User.findById(userId);
        if (!user) {
            // If user does not exist, return error response
            return res.status(404).json({ message: "User not found" });
        }

        const post = await Post.findById(id); // Find post by ID
        if (!post) {
            // If post does not exist, return error response
            return res.status(404).json({ message: "Post not found" });
        }

        if (!post.likes.includes(userId)) {
            // If user has not liked the post, add like
            await post.updateOne({ $push: { likes: userId } });

            //get the user who created the post


            res.status(201).json("Post liked");


            /*send notification to the user who created the post*/
            const owner = await User.findById(post.userId);
            //if the user who liked the post is not the owner of the post we send the notification
            if (user._id.toString() !== owner._id.toString()) {
                try {
                    await sendNotificationToUser(
                        "New like", //notification title
                        `${user.firstName} ${user.lastName} liked your post`, //notification body
                        owner.fcmToken,
                        `/post/${post._id}`, //optional parameter : screen to navigate to when the user clicks on the notification
                        null, //optional parameter : image to display in the notification
                        user.imageUrl //optional parameter : image of the user who liked
                    );
                    console.log("notification sent");
                } catch (error) {
                    console.log(error);
                }
            }
        } else {
            // If user has already liked the post, remove like
            await post.updateOne({ $pull: { likes: userId } });
            res.status(200).json("Post Unliked");
        }
    } catch (error) {
        // If there is an error, pass to error handling middleware
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/like
/**
 * Likes a post
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.likePost = async(req, res, next) => {
    const { postId, userId } = req.body;

    try {
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if the user has already liked the post
        const existingLike = await Like.findOne({ postId, userId });

        if (existingLike) {
            return res.status(400).json({ message: "Post already liked" });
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
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/unlike
/**
 * Unlikes a post
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.unlikePost = async(req, res, next) => {
    const { postId, userId } = req.body;

    try {
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if the user has liked the post
        const like = await Like.findOne({ postId, userId });

        if (!like) {
            return res.status(400).json({ message: "Post not liked" });
        }

        // Remove the like from the post's like array
        post.likes.pull(like._id);
        await post.save();

        // Remove the like document
        await like.deleteOne();

        res.status(200).json({ message: "Post unliked successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/add-comment
/**
 * Adds a new comment to a post and updates the related user and post documents
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Object} Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.addComment = async(req, res, next) => {
    const { postId, userId, content } = req.body;

    try {
        // Find the post related to the comment
        const post = await Post.findById(postId);
        // Return an error if the post is not found
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Create a new comment
        const comment = new Comment({
            userId,
            postId,
            content,
        });
        // Save the comment to the database
        await comment.save();
        // Populate the comment with the user's firstName, lastName and imageUrl for the response
        const newComment = await comment.populate({
            path: "userId",
            select: "firstName lastName imageUrl",
        });

        // Add the comment to the post's comments array and save the post document
        post.comments.push(comment._id);
        await post.save();

        // Add the comment to the user's comments array and save the user document
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        user.comments.push(comment._id);
        await user.save();
        // Return a success response with the new comment document
        res.status(201).json({ message: "Comment added successfully", newComment });



        const owner = await User.findById(post.userId);
        //if the user who liked the post is not the owner of the post we send the notification
        if (user._id.toString() !== owner._id.toString()) {
            try {
                await sendNotificationToUser(
                    "New like", //notification title
                    `${user.firstName} ${user.lastName} commented on your post.`, //notification body
                    owner.fcmToken,
                    `/post/${post._id}`, //optional parameter : screen to navigate to when the user clicks on the notification
                    null, //optional parameter : image to display in the notification
                    user.imageUrl //optional parameter : image of the user who commented
                );
                console.log("notification sent");
            } catch (error) {
                console.log(error);
            }
        }
    } catch (error) {
        // Handle any errors that occur during the function execution
        res.status(500).json({ message: "Internal server error", error: error });
    }
};
/**
 * Updates a comment in the database.
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateComment = async(req, res, next) => {
    // Get the comment ID, user ID, and new content from the request body
    const { commentId, userId, content } = req.body;

    try {
        // Find the comment in the database by its ID
        const comment = await Comment.findById(commentId);
        // If the comment doesn't exist, return a 404 error
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        // Check if the user ID matches the user who added the comment
        if (comment.userId.toString() !== userId) {
            // If not, return a 401 unauthorized access error
            return res.status(403).json({ message: "Unauthorized access" });
        }

        // Update the comment content
        comment.content = content;
        await comment.save();
        // Send a success response with the updated comment
        res.status(200).json({ message: "Comment updated successfully", comment });
    } catch (error) {
        // If an error occurs, return a 500 internal server error
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/comment/delete-comment
/**
 * Deletes a comment from the database
 * @author Aziz guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @returns {object} - The response object with a success message
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.deleteComment = async(req, res, next) => {
    const { commentId, userId } = req.body;

    try {
        // Find the comment by ID
        const comment = await Comment.findById(commentId);

        if (!comment) {
            // If the comment doesn't exist, return a 404 error
            return res.status(404).json({ message: "Comment not found" });
        }

        // Check if the user ID matches the user who added the comment or the user who added the post
        if (
            comment.userId.toString() !== userId &&
            comment.post.userId.toString() !== userId
        ) {
            // If the user is not authorized, return a 401 error
            return res.status(403).json({ message: "Unauthorized access" });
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
        // Return a success message
        res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
        // If an error occurred, return a 500 error
        res.status(500).json({ message: "Internal server error", error: error });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/posts/get-time-line-posts/:userId/:entrepriseId
/**
 * Retrieves timeline posts for a friends user or admin
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} req.params - The request params.
 * @param {string} req.params.userId - The user ID.
 * @param {string} req.params.enterpriseId - The enterprise ID.
 * @param {Object} res - The response object.
 * @param {Object} next - The next middleware function.
 * @returns {Object} A JSON object containing unique posts.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getTimelinePosts = async(req, res, next) => {
    // Destructure the userId and enterpriseId from the request parameters
    const { userId, enterpriseId } = req.params;

    try {
        // Find the logged in user by their userId
        const loggedInUser = await User.findById(userId);
        // If the user is not found, return an error response
        if (!loggedInUser) {
            return res.status(404).json({ message: "User not found" });
        }

        let pipeline = [];
        // If the user is an admin, only return posts from their enterprise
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
            // If the user is not an admin, return posts from themselves and their friends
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
        res.status(500).json({ message: "Internal server error", error: error });
    }
};