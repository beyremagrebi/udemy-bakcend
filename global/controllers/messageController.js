const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");

//-------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-messages/:chatId
/**
 * Retrieves all messages from a specific chat
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {function} next - Express middleware function
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllMessages = async (req, res) => {
  try {
    //get the last message
    const lastMessage = await Message.findOne({
      roomId: req.params.chatId,
    }).sort({ createdAt: -1 });
    if(!lastMessage){
      return res.status(200).json([]);
    }
    if (lastMessage.author._id != req.user._id) {
      //update the readBy field if the user is not already in the readBy array
      if (!lastMessage.readBy.includes(req.user._id)) {
        lastMessage.readBy.push(req.user._id);
        await lastMessage.save();
      }
    }
    // Find all messages in the specified chat, and populate the 'author' fields
    const message = await Message.find({ roomId: req.params.chatId }).populate(
      "author",
      "firstName lastName imageUrl gender"
    );
    if(!message || message.length === 0){
      return res.status(200).json([]);
    }

    // var messages = [];
    // for (let i = 0; i < message.length; i++) {
    //   const msg = message[i];

    //   // Convert the createdAt field to a timestamp
    //   const timestamp = new Date(msg.createdAt).getTime();
    //   msg.createdAt = timestamp;

    //   // Create an id field and assign the value of _id in the author object
    //   const author = {
    //     id: msg.author._id,
    //     firstName: msg.author.firstName,
    //     lastName: msg.author.lastName,
    //     imageUrl: msg.author.imageUrl,
    //   };

    //   const newMessage = {
    //     author: author,
    //     text: msg.text,
    //     createdAt: timestamp, //timestamp,
    //     id: msg._id,
    //     roomId: msg.roomId._id,
    //     type: msg.type,
    //     chat: msg.roomId,
    //   };
    //   messages.push(newMessage);
    // }
    // Send the messages as a JSON response
    res.status(200).json(message.reverse());
  } catch (error) {
    // If an error occurs, pass it to the next middleware function
    console.log(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// ------------------------------------------------------------------------------------------------------------------------------------POST /api/message
/**
 * Sends a message to a chat.
 * @author Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 * @throws {Error} - If there's an error while creating the message.
 * @returns {object} - The created message object.
 */
exports.sendMessage = async (req, res) => {
  const { content, chatId } = req.body;
  // Check if content and chatId are valid.
  if (!content || !chatId) {
    return res.status(400).json({ message: "Content and chatId are required" });
  }
  // Create a new message object.
  var newMessage = {
    author: req.user._id, // todo req.user._id
    text: content,
    roomId: chatId,
    readBy:[req.user._id],
    type: "text",
  };
  try {
    // Create the message in the database.
    var message = await Message.create(newMessage);

    // Populate the message's sender and change _id to id
    message = await message.populate("author", "firstName lastName imageUrl");
    // Populate the message's chat and keep
    message = await message.populate("roomId");
    // Populate the users field of the chat.
    message = await message.populate("roomId.users");
    // Update the latest message field of the chat.
    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });
    // Send the message as a response and change the _id field to id.
    //convert the createdat from this format 2023-06-27T21:39:57.043+00:00 to timestamp
    const timestamp = new Date(message.createdAt).getTime();
    res.status(200).json({
      author: {
        id: message.author._id,
        firstName: message.author.firstName,
        lastName: message.author.lastName,
        imageUrl: message.author.imageUrl,
      },
      text: message.text,
      createdAt: timestamp, //timestamp,
      id: message._id,
      roomId: message.roomId._id,
      type: message.type,
      chat: message.roomId,
    });
  } catch (error) {
    // Handle any errors that occur during message creation.
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

exports.sendMessagesToClasse = async(req,res) =>{
  const {message} = req.body;
  const classes = req.body.classes;

  if(!message || !classes || classes.length === 0 || typeof message !== "string"){
    return res.status(400).json({message:"Message and classes are required"});
  }
  try {
    for(const classe of classes){
      const chat = await Chat.findOne({classeId:classe});
      if(chat){
        const newMessage = {
          author: req.user._id,
          text: message,
          roomId: chat._id,
          type: "text",
        };
        const messageCreated = new Message(newMessage);
        await messageCreated.save();
     } else {
      return res.status(400).json({message:"Chat not found"});
     }
    }
    return res.status(200).json({message:"Messages sent successfully"});
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
}

exports.sendMessageToUsers = async(req,res) => {
  const {message} = req.body;
  const users = req.body.users;
  if(!message || !users || users.length === 0 || typeof message !== "string"){
    return res.status(400).json({message:"Message and classes are required"});
  }
  try {
    for(const user of users){
      var isChat = await Chat.find({
          isGroupChat: false,
          $and: [
            { users: { $elemMatch: { $eq: user } } },
            { users: { $elemMatch: { $eq: req.user._id } } },
          ],
      })
      .populate("users", "imageUrl firstName lastName")
      .populate("latestMessage");
      isChat = await User.populate(isChat, {
        path: "latestMessage.sender",
        select: "name imageUrl email",
      });
      if(isChat.length > 0){
        const newMessage = {
          author: req.user._id,
          text: message,
          roomId: isChat[0]._id,
          type: "text",
        };
        const messageCreated = new Message(newMessage);
        await messageCreated.save();
      } else {
        var chatData = {
          chatName: "Personal Chat",
          isGroupChat: false,
          users: [user, req.user._id],
        }
        const createdChat = new Chat(chatData);
        await createdChat.save();
      }
    }
    return res.status(200).json({message:"Messages sent successfully"});
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
}


exports.readMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);


    if (!message) {
      return res.status(404).send("Message not found");
    }

    if (!message.readBy.includes(req.user._id)) {
      message.readBy.push(req.user._id);
      await message.save();
    }
    res.status(200).json(message);
  } catch (err) {
    res.status(500).send("Internal server error");
  }
};


exports.getLatestMessageReadByUser = async (req, res) => {
  try {
    const latestMessage = await Message.findOne({
      readBy: req.params.userId, 
    })
      .sort({ createdAt: -1 })



    return res.status(200).json(latestMessage);
    
  } catch (error) {
    console.error("Error fetching latest message read by user:", error);
    return res.status(500).json({
      message: "An error occurred while fetching the latest message.",
      error: error.message,
    });
  }
};
