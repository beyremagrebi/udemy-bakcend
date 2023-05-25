const Message = require("../models/Message");
const Chat = require("../models/Chat");
const User = require("../models/User");
const Classe = require("../models/Classe");
const ErrorHandler = require("../utils/ErrorHandler");
const Enterprise = require("../models/Enterprise");

// create chat
exports.createChat = async (req, res, next) => {
  const { userId } = req.body;
  if (!userId) {
    return next(new ErrorHandler("invalid userId", 400));
  }
  var isChat = await Chat.find({
    isGroupChat: false,
    $and: [
      { users: { $elemMatch: { $eq: req.user._id } } },
      { users: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate("users", "-password")
    .populate("latestMessage");
  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name imageUrl email",
  });
  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {
    var chatData = {
      chatName: "sender",
      isGroupChat: false,
      users: [req.user._id, userId],
    };
    try {
      const createdChat = await Chat.create(chatData);
      const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
        "users",
        "-password"
      );
      res.status(200).json(fullChat);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
};
// get all the chats
exports.fetchChats = async (req, res, next) => {
  try {
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate("latestMessage")
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.sender",
          select: "name imageUrl email",
        });
        res.status(200).json(results);
      });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

exports.createGroupChat = async (req, res, next) => {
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

    res.status(201).json(savedChat);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
exports.createChatinSameEnterprise = async (req, res, next) => {
  const { user1Id, user2Id } = req.body;

  try {
    // Find the users by their IDs
    const user1 = await User.findById(user1Id);
    const user2 = await User.findById(user2Id);

    if (!user1 || !user2) {
      return next(new ErrorHandler("Users not found", 404));
    }

    // Check if both users belong to the same enterprise
    if (user1.enterprise.toString() !== user2.enterprise.toString()) {
      return next(
        new ErrorHandler("Users are not in the same enterprise", 400)
      );
    }

    // Create a new chat
    const newChat = new Chat({
      chatName: "sender",
      isGroupChat: false,
      users: [user1Id, user2Id],
    });

    // Save the new chat
    const savedChat = await newChat.save();

    // Update the users' chat arrays
    user1.chats.push(savedChat);
    user2.chats.push(savedChat);

    await Promise.all([user1.save(), user2.save()]);

    res.status(201).json(savedChat);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
exports.getUserChats = async (req, res, next) => {
  const { userId } = req.params;

  try {
    // Find the user by their ID
    const user = await User.findById(userId).populate("chats");

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    const userChats = user.chats;

    res.json(userChats);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
