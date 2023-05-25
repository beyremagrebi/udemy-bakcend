const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");
const ErrorHandler = require("../utils/ErrorHandler");

exports.getAllMessages = async (req, res, next) => {
  try {
    const message = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name imageUrl email")
      .populate("chat");
    res.status(200).json(message);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

exports.sendMessage = async (req, res, next) => {
  const { content, chatId } = req.body;
  if (!content || !chatId) {
    return next(new ErrorHandler("Invalid Chat", 400));
  }
  var newMessage = {
    sender: req.user._id,
    content: content,
    chatId: chatId,
  };
  try {
    var message = await Message.create(newMessage);

    message = await message.populate("sender", "name", "imageUrl");
    message = await message.populate("chat");

    message = await User.populate(message, {
      path: "chat.users",
      select: "name imageUrl email",
    });
    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });
    res.status(200).json(message);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
