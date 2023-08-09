const path = require("path");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { sendEmail } = require("../../utils/email-sender");
const User = require("../../models/User");
const Subject = require("../../models/Subject");
const { cacheHas, cacheUpdate } = require("../cacheController");
const { userValidator } = require("../../utils/inputValidators");
const Enterprise = require("../../models/Enterprise");
const catchAsyncError = require("../../middlewares/catchAsyncError");
const generatePasswordHashed = require("../../utils/generatePassword");
const { v4: uuidv4 } = require("uuid");
const { default: mongoose } = require("mongoose");
const Facility = require("../models/Facility");
const { deleteFiles } = require("../../utils/fileUtils");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/send-invitation
/**
 * Sends an invitation from a sender to a receiver.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The response object.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.sendInvitation = async (req, res, next) => {
  // Extract the senderId and receiverId
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);
    // Check if the sender and receiver exist
    if (!sender || !receiver) {
      // If the sender or receiver are not found
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Check if the sender and receiver are already friends
    const areFriends = sender.friends.includes(receiverId);

    if (areFriends) {
      // If the sender and receiver are already friends
      return res.status(400).json({ message: "Users are already friends" });
    }

    // Check if an invitation already exists between the sender and receiver
    const existingInvitation = sender.invitations.find(
      (invitation) =>
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );
    // If an invitation already exists
    if (existingInvitation) {
      return res.status(400).json({ message: "Invitation already sent" });
    }

    // Create a new invitation for the sender and receiver
    const invitation = {
      sender: senderId,
      receiver: receiverId,
      status: "pending",
    };
    // Add the invitation to the sender and receiver
    sender.invitations.push(invitation);
    // Add the invitation to the receiver
    receiver.invitations.push(invitation);
    // Save the sender and receiver
    await sender.save();
    // Save the receiver
    await receiver.save();
    // Return success
    res.status(200).json({ message: "Invitation sent successfully" });
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/accept-invitation
/**
 * Accepts a friend invitation between two users.
 * @author Aziz guennichi
 * @param {Object} req - The request object containing the sender and receiver IDs.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The JSON response indicating whether the invitation was accepted successfully.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.acceptInvitation = async (req, res, next) => {
  // Extract the sender and receiver IDs from the request body
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);
    // Return an error response if either the sender or receiver was not found
    if (!sender || !receiver) {
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Find the invitation and update its status to "accepted"
    const invitation = sender.invitations.find(
      (invitation) =>
        invitation.receiver &&
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );
    // Return an error response if the invitation was not found
    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    invitation.status = "accepted";
    await sender.save();

    // Add each user to the other user's friends list
    sender.friends.push(receiverId);
    receiver.friends.push(senderId);

    await sender.save();
    await receiver.save();
    // Return a success response
    res.status(200).json({ message: "Invitation accepted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/reject-invitation
/**
 * Rejects an invitation from a sender to a receiver.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @throws {Error} Will throw an error if there is a server error.
 */
exports.rejectInvitation = async (req, res, next) => {
  // Extract sender and receiver IDs from request body
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Find the invitation and remove it from both sender and receiver
    const senderInvitationIndex = sender.invitations.findIndex(
      (invitation) =>
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );
    // Find the index of the receiver's invitation from the sender that is still pending
    const receiverInvitationIndex = receiver.invitations.findIndex(
      (invitation) =>
        invitation.sender.toString() === senderId &&
        invitation.status === "pending"
    );
    // If either invitation was not found, return a 404 error
    if (senderInvitationIndex === -1 || receiverInvitationIndex === -1) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    sender.invitations.pull(sender.invitations[senderInvitationIndex]._id); // Remove the invitation from the sender's list of invitations
    receiver.invitations.pull(
      // Remove the invitation from the receiver's list of invitations
      receiver.invitations[receiverInvitationIndex]._id
    );

    await sender.save();
    await receiver.save();

    res.status(200).json({ message: "Invitation rejected successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
// ------------------------------------------------------------------------------------------------------------------------------------GET /api/invitation/sender/:id
/**
 * Retrieves all invitations for a given user ID.
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllIvitation = async (req, res, next) => {
  // Extract the user ID from the request parameters
  const { id } = req.params;

  try {
    // Check if the user exists in the database
    const user = await User.findById(id).populate({
      path: "invitations",
      populate: {
        path: "sender receiver",
        model: "User",
      },
    });
    // If user does not exist, return 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Extract the user's invitations
    const invitations = user.invitations;
    // Return the invitations as JSON response
    res.status(200).json({ invitations });
  } catch (error) {
    // Call the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/invitation/receiver/:id
/**
 * Retrieves invitations for a given receiver ID.
 * @author Aziz guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express middleware function.
 * @returns {Promise<void>} - Promise that resolves when the function completes.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getInvitationsByReceiver = async (req, res, next) => {
  // Extract the user ID from the request parameters
  const { id } = req.params;

  try {
    // Check if the receiver exists in the database
    const receiver = await User.findById(id).populate({
      path: "invitations",
      populate: {
        path: "receiver sender",
        model: "User",
      },
    });

    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Find the receiver's invitations
    const invitations = receiver.invitations;
    // Send the invitations in the response
    res.status(200).json({ invitations });
  } catch (error) {
    // Pass the error to the next middleware function
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------POST /api/friends/remove
/**
 * Remove a friend relationship between two users.
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.removeFriend = async (req, res, next) => {
  // Extract the user ID and friend ID from the request body
  const { userId, friendId } = req.body;

  try {
    // Check if the user and friend exist in the database
    const user = await User.findById(userId);
    const friend = await User.findById(friendId);

    if (!user || !friend) {
      return res.status(404).json({ message: "User or friend not found" });
    }

    // Check if the friend is present in the user's friends list
    const isFriend = user.friends.includes(friendId);

    if (!isFriend) {
      return res.status(400).json({ message: "Friend relationship not found" });
    }

    // Remove the friend from the user's friends list
    user.friends.pull(friendId);
    await user.save();

    // Remove the user from the friend's friends list
    friend.friends.pull(userId);
    await friend.save();
    // Return a success response
    res.status(200).json({ message: "Friend removed successfully" });
  } catch (error) {
    // Call the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/fcm/store-token
/**
 * Stores the FCM token for a given user ID in the database.
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Promise<void>} - Promise that resolves when the function completes.
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 * @async
 * @function
 * @name storeFCMToken
 * @description Stores the FCM token for a given user ID in the database.
 * @example
 * storeFCMToken(req, res, next);
 * @summary Stores the FCM token for a given user ID in the database.
 * @returns {Object} - The response object.
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 **/
exports.storeFCMToken = async (req, res, next) => {
  // Extract the user ID and FCM token from the request body
  const { userId, token } = req.body;

  try {
    // Check if the user exists in the database
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Store the FCM token in the user's document
    user.fcmToken = token;
    await user.save();
    // Return a success response
    console.log(token);
    res.status(200).json({ message: "FCM token stored successfully" });
  } catch (error) {
    // Call the error handling middleware
    console.log(error);
    res.status(500).json({ message: "Internal server error", error: error });
  }
};

/**
 * add a post in the array posts in user
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.addPost = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user by ID and enterprise reference
    const user = await User.findOne({
      _id: userId,
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user's posts field
    user.posts = [...user.posts, req.body.posts];

    // Save the updated user
    await user.save();

    // Send a response with the updated user
    res.status(200).json({ message: "User posts updated successfully", user });
  } catch (error) {
    // Handle any error that occurs during the process
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * add a postId in array likes in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.addLike = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user by ID and enterprise reference
    const user = await User.findOne({
      _id: userId,
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user's posts field
    user.likes = [...user.likes, req.body.likes];

    // Save the updated user
    await user.save();

    // Send a response with the updated user
    res.status(200).json({ message: "User posts updated successfully", user });
  } catch (error) {
    // Handle any error that occurs during the process
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * delete a like from array posts in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.deleteLike = async (req, res) => {
  // retrive a postId in the params
  const { postId } = req.params;
  try {
    // find the user and delete the exist id post from the likes array
    const user = await User.findOneAndUpdate(
      { likes: postId },
      { $pull: { likes: postId } },
      { new: true }
    );
    // if the user not exist return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Return a success response
    res.status(200).json({ message: "Post deleted" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

/**
 * delete a post from array posts in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.deletePostInUser = async (req, res) => {
  // retrive a postId in the params
  const { postId } = req.params;
  try {
    // find the user and delete the exist id post
    const user = await User.findOneAndUpdate(
      { posts: postId },
      { $pull: { posts: postId } },
      { new: true }
    );
    // if the user not exist return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // find the enterprise and delete the exist post
    const enterprise = await Enterprise.findOneAndUpdate(
      { posts: postId },
      { $pull: { posts: postId } },
      { new: true }
    );
    // if the enterprise not exist return a 404 error
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    // return a success message
    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * add a comment to the comment array in the user
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.addCommentToUser = async (req, res) => {
  // send the commentId in the req.body
  const { comment } = req.body;
  // send the userId in the req.params
  const { userId } = req.params;
  try {
    // find the user and push the comment id in the comments array
    const user = await User.findOneAndUpdate(
      { _id: userId },
      { $push: { comments: comment } },
      { new: true }
    );
    // if the user not found return 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // return a success message
    res.status(200).json({ message: "Comment added successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * Delete a comment
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.deleteComment = async (req, res) => {
  // send the comment id in the params
  const { commentId } = req.params;
  try {
    // find the user and delete the comment id from the comments array
    const user = await User.findOneAndUpdate(
      { comments: commentId },
      { $pull: { comments: commentId } },
      { new: true }
    );
    // return a success response
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * retrive all invitation by sender
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.getInvitationBySender = async (req, res) => {
  // send the sender id in the params
  const { senderId } = req.params;

  try {
    // find the sender and populate the receiver information
    const sender = await User.findById(senderId)
      .populate("invitations.receiver", "firstName lastName email imageUrl")
      .exec();
    // if the sender not found return 404
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }
    // filter the invitations
    const senderInvitations = sender.invitations.filter(
      (invitation) => invitation.sender.toString() === senderId
    );
    // return the invitations
    res.status(200).json(senderInvitations);
  } catch (error) {
    // if an error return a 500 error
    res.status(500).json({ message: error.message });
    console.log(error);
  }
};
/**
 * retrive all invitation by receiver
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
exports.getAllInvitationbyReceiver = async (req, res) => {
  // send the receiverId in params
  const { receiverId } = req.params;

  try {
    // find the receiver and populate the sender information
    const receiver = await User.findById(receiverId)
      .populate("invitations.sender", "firstName lastName email imageUrl")
      .exec();
    // if the receiver not found return a 404 error
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }
    // filter the invitations
    const receiverInvitations = receiver.invitations.filter(
      (invitation) => invitation.receiver.toString() === receiverId
    );
    // return the invitations
    res.status(200).json(receiverInvitations);
  } catch (error) {
    // if an error return a 500 error
    res.status(500).json({ message: error.message });
  }
};
exports.getUserFriends = async (req, res) => {
  const { userId } = req.params;
  try {
    // Find the user by ID and populate the 'friends' field with additional information
    const user = await User.findById(userId)
      .populate({
        path: "friends",
        select: "firstName lastName email imageUrl",
      })
      .exec();

    // If the user is not found, return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return the user's friends
    res.status(200).json(user.friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * Adds a post to an enterprise's posts array
 * @author Aziz guennichi
 * @param {Object} req - Express request object with enterpriseId and post data in the body
 * @param {Object} res - Express response object
 */
exports.addPostInFacility = async (req, res) => {
  try {
    // Get the enterpriseId from the request params
    const { facilityId } = req.params;

    // Find the user by ID and enterprise reference
    const facility = await Facility.findOne({
      _id: facilityId,
    });
    // If the enterprise is not found, return a 404 response with an error message
    if (!facility) {
      return res
        .status(404)
        .json({ message: "User not found in this facility" });
    }

    // Update the user's posts field
    facility.posts = [...facility.posts, req.body.posts];

    // Save the updated user
    await facility.save();

    // Send a response with the updated user
    res.status(200).json({ message: "post created successfully", facility });
  } catch (error) {
    // If an error occurs during the process, return a 500 response with an error message
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
