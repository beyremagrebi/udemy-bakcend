const Message = require("../models/Message");
const Chat = require("../models/Chat");
const User = require("../models/User");
const Classe = require("../models/Classe");
const ErrorHandler = require("../utils/ErrorHandler");
const Enterprise = require("../models/Enterprise");

// -------------------------------------------------------------------------------------------------------------------------------------- POST /api/create-chat
/**
 * Create a new chat or retrieve an existing one if it already exists
 * @author Aziz Guennichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @param {Function} next - The next middleware function
 * @throws {Error} - If userId is not provided or if chat creation fails
 */
exports.createChat = async(req, res, next) => {
    const userId = req.user
    if (!userId) {
        return res.status(400).json({ message: "Invalid userId" }); // return error if userId is not provided
    }
    console.log(userId._id)
    var isChat = await Chat.find({
            isGroupChat: false,
            $and: [
                { users: { $elemMatch: { $eq: userId } } },
                { users: { $elemMatch: { $eq: req.body.id } } }, // todo req.user._id
            ],
        })
        //populate the users id, imageUrl, firstname and lastname
        .populate("users", "imageUrl firstName lastName")
        .populate("latestMessage");
    isChat = await User.populate(isChat, {
        path: "latestMessage.sender",
        select: "name imageUrl email",
    });
    if (isChat.length > 0) {
        res.send(isChat[0]); // return the existing chat
    } else {
        var chatData = {
            chatName: "sender",
            isGroupChat: false,
            users: [req.body.id, userId], // todo req.user._id
        };
        try {
            const createdChat = await Chat.create(chatData); // create new chat
            const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
                "users",
                "-password"
            );
            res.status(201).json(fullChat); // return the newly created chat
        } catch (error) {
            res
                .status(500)
                .json({ message: "Internal server error", error: error.message }); // return error if chat creation fails
        }
    }
};
// -------------------------------------------------------------------------------------------------------------------------------------- GET /api/get-chats/:id
/**
 * Fetches all chats of a user.
 * @author Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The newly created chat object.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.fetchChats = async(req, res, next) => {
    // Finds all chats where user is present.
    try {
        Chat.find({ users: { $elemMatch: { $eq: req.user._id } } }) // todo req.user._id
            .populate("users", "firstName lastName imageUrl") // Populates the users array without password field.
            .populate("groupAdmin", "-password") // Populates the groupAdmin object without password field.
            .populate("latestMessage") // Populates the latestMessage object.
            .sort({ updatedAt: -1 }) // Sorts the chats in descending order of updatedAt field.
            .then(async(results) => {
                results = await User.populate(results, {
                    path: "latestMessage.author",
                    select: "firstName lastName imageUrl",
                });
                //remove chats with no messages
                results = results.filter((chat) => chat.latestMessage != null);
                res.status(200).json(results); // Sends the results as response.
            });
    } catch (error) {
        res
            .status(500)
            .json({ message: "Internal server error", error: error.message }); // Handles any error occurred during execution.
    }
};

// -------------------------------------------------------------------------------------------------------------------------------------- POST /api/create-group
/**
 * Creates a new group chat for a given class ID and chat name.
 * @author Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The newly created chat object.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.createGroupChat = async(req, res, next) => {
    // Extract the class ID and chat name from the request

    const { classId } = req.params;
    const { chatName } = req.body;

    try {
        // Find the class by its ID
        const classe = await Classe.findById(classId);
        if (!classe) {
            return res.status(404).json({ error: "Class not found" });
        }

        // Create a new group chat
        const newChat = new Chat({
            chatName,
            isGroupChat: true,
            users: classe.students, // Include all students in the chat
            groupAdmin: classe.instructors, // Set the instructors as the admin
        });

        // Save the new chat
        const savedChat = await newChat.save();
        // Return the newly created chat object
        res.status(201).json(savedChat);
    } catch (error) {
        // If an error occurs, call the next middleware function
        res
            .status(500)
            .json({ message: "Internal server error", error: error.message });
    }
};

// -------------------------------------------------------------------------------------------------------------------------------------- PUT /api/rename-group/:adminId
/**
 * Renames a chat group.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The updated chat group.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.renameGroupe = async(req, res, next) => {
    // Destructure the chatId and chatName from the request body
    const { chatId, chatName } = req.body;
    try {
        // Find the chat by its ID and populate the users and groupAdmin fields
        const chat = await Chat.findById(chatId)
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        // If the chat doesn't exist, return a 404 error
        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }
        // Destructure the groupAdmin field from the chat

        const { groupAdmin } = chat;

        // Check if the current user is the group admin
        const isAdmin = groupAdmin.some(
            (admin) => admin._id.toString() === req.params.adminId
        );
        // If the user is not the group admin, return a 403 error

        if (!isAdmin) {
            return res
                .status(403)
                .json({ message: "Only group admin can rename the chat" });
        }
        // Update the chat's chatName field and save the chat

        chat.chatName = chatName;
        const updatedChat = await chat.save();
        // Return the updated chat
        res.status(200).json(updatedChat);
    } catch (error) {
        // If an error occurs, pass it to the error handler middleware
        res
            .status(500)
            .json({ message: "Internal server error", error: error.message });
    }
};

// -------------------------------------------------------------------------------------------------------------------------------------- PUT /api/remove-user/:adminId
/**
 * Removes a user from a chat group
 * @author Aziz Guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.removeUserFromGroup = async(req, res, next) => {
    const { chatId, userId } = req.body;
    try {
        // find chat with id
        const chat = await Chat.findById(chatId)
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        // Check if the user making the request is a group admin
        const isAdmin = chat.groupAdmin.some(
            (admin) => admin._id.toString() === req.params.adminId.toString()
        );

        if (!isAdmin) {
            return res.status(403).json({
                message: "Only the group admin can remove users from the group",
            });
        }
        // remove the user from the array of users in the Chat
        const updatedChat = await Chat.findByIdAndUpdate(
                chatId, { $pull: { users: userId } }, { new: true }
            )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!updatedChat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        res.status(200).json(updatedChat);
    } catch (error) {
        res
            .status(500)
            .json({ message: "Internal server error", error: error.message });
    }
};

// -------------------------------------------------------------------------------------------------------------------------------------- POST /api/add-user/:adminId
/**
 * Adds a user to a chat group.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object containing chatId and userId in the request body
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Object} - The updated chat object with the newly added user
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.addToGroup = async(req, res, next) => {
    const { chatId, userId } = req.body;
    try {
        // find chat with id
        const chat = await Chat.findById(chatId)
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        // Check if the user making the request is a group admin
        const isAdmin = chat.groupAdmin.some(
            (admin) => admin._id.toString() === req.params.adminId.toString()
        );

        if (!isAdmin) {
            return res
                .status(403)
                .json({ message: "Only the group admin can add users to the group" });
        }
        // add the user in the array users in Chat model
        const updatedChat = await Chat.findByIdAndUpdate(
                chatId, { $push: { users: userId } }, { new: true }
            )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        if (!updatedChat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        res.status(200).json(updatedChat);
    } catch (error) {
        res
            .status(500)
            .json({ message: "Internal server error", error: error.message });
    }
};