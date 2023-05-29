const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");
const ErrorHandler = require("../utils/ErrorHandler");

exports.getAllMessages = async (req, res, next) => {
  try {
    const message = await Message.find({ chat: req.params.chatId })
      .populate("sender", "firstName imageUrl email")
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
    sender: req.body.id,
    content: content,
    chat: chatId,
  };
  try {
    var message = await Message.create(newMessage);

    message = await message.populate("sender", "firstName");
    message = await message.populate("chat");

    message = await User.populate(message, {
      path: "chat.users",
      select: "firstName imageUrl email",
    });
    await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });
    res.status(200).json(message);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
