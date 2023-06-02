const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");
const ErrorHandler = require("../utils/ErrorHandler");

//-------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-messages/:chatId
/**
 * Retrieves all messages from a specific chat
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {function} next - Express middleware function
 * @returns {Object} - Express response object
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
exports.getAllMessages = async (req, res, next) => {
  try {
    // Find all messages in the specified chat, and populate the 'sender' and 'chat' fields
    const message = await Message.find({ chat: req.params.chatId })
      .populate("sender", "firstName imageUrl email")
      .populate("chat");
    // Send the messages as a JSON response
    res.status(200).json(message);
  } catch (error) {
    // If an error occurs, pass it to the next middleware function
    res.status(500).json({ message: "Internal server error", error: error });
  }
};

// ------------------------------------------------------------------------------------------------------------------------------------POST /api/message
/**
 * Sends a message to a chat.
 * @author Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 * @throws {ErrorHandler} - If chatId or content is invalid.
 * @throws {ErrorHandler} - If there's an error while creating the message.
 * @returns {object} - The created message object.
 */
exports.sendMessage = async (req, res, next) => {
  const { content, chatId } = req.body;
  // Check if content and chatId are valid.
  if (!content || !chatId) {
    return res.status(400).json({ message: "Content and chatId are required" });
  }
  // Create a new message object.
  var newMessage = {
    sender: req.body.id,
    content: content,
    chat: chatId,
  };
  try {
    // Create the message in the database.
    var message = await Message.create(newMessage);

    // Populate the message's sender and chat fields.
    message = await message.populate("sender", "firstName");
    message = await message.populate("chat");
    // Populate the users field of the chat.
    message = await User.populate(message, {
      path: "chat.users",
      select: "firstName imageUrl email",
    });
    // Update the latest message field of the chat.
    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });
    // Send the message as a response.
    res.status(200).json(message);
  } catch (error) {
    // Handle any errors that occur during message creation.
    res.status(500).json({ message: "Internal server error", error: error });
  }
};
