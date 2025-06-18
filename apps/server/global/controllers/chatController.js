const Chat = require("../models/Chat");
const User = require("../models/User");
const ClassFaculty = require("../../faculty/models/Classe")
const ClassTc = require("../../training-center/models/Classe")
const Facilty = require('../models/Facility')
const Teaching =require('../../faculty/models/Teaching')

// -------------------------------------------------------------------------------------------------------------------------------------- POST /api/create-chat
/**
 * Creates a new one-on-one chat or returns an existing chat if one already exists between the sender and recipient.
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object 
 * @returns {Object} The newly created or existing chat object
 * @throws {Error} If userId is not provided or chat creation fails
*/

exports.createChat = async (req, res) => {
  // Check if a valid user ID is provided
  const userId = req.user;
  if (!userId) {
    return res.status(400).json({ message: "Invalid userId" }); // Return error if no user ID
  }

  // Look for an existing one-on-one chat between the users
  var isChat = await Chat.find({
    isGroupChat: false,
    $and: [
      { users: { $elemMatch: { $eq: userId } } },
      { users: { $elemMatch: { $eq: req.body.id } } },
    ]
  }).populate("users").populate("latestMessage");

  // Populate sender details
  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name imageUrl email"
  });

  // If chat exists, return it
  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {

    // Otherwise create new chat
    var chatData = {
      chatName: "sender",
      isGroupChat: false,
      users: [req.body.id, userId]
    };

    try {
      const createdChat = await Chat.create(chatData);

      // Populate user fields and return 
      const fullChat = await Chat.findOne({ _id: createdChat._id }).populate("users", "-password");
      res.status(201).json(fullChat);

    } catch (error) {

      // Handle errors
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  }
};
// -------------------------------------------------------------------------------------------------------------------------------------- GET /api/get-chats/:id
/**
 * Fetches all chats of a user.
 * @author Med Aziz Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The newly created chat object.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.fetchChats = async (req, res) => {
  // Finds all chats where user is present.
  try {
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } }) // todo req.user._id
      .populate("users", "firstName lastName imageUrl gender") // Populates the users array without password field.
      .populate("groupAdmin", "-password") // Populates the groupAdmin object without password field.
      .populate("latestMessage") // Populates the latestMessage object.
      .sort({ updatedAt: -1 }) // Sorts the chats in descending order of updatedAt field.
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.author",
          select: "firstName lastName imageUrl",
        });
        //remove chats with no messages
        results = results.filter((chat) => chat.latestMessage != null || chat.isGroupChat);
        res.status(200).json(results); // Sends the results as response.
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message }); // Handles any error occurred during execution.
  }
};


exports.fetchPrivateChats = async (req, res) => {
  try {
    Chat.find({
      users: { $elemMatch: { $eq: req.user._id } }, 
      isGroupChat: false, 
    })
      .populate("users", "firstName lastName imageUrl gender") 
      .populate("latestMessage") 
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.author",
          select: "firstName lastName imageUrl",
        });
        results = results.filter((chat) => chat.latestMessage != null);
        res.status(200).json(results); 
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message }); // Handles any error occurred during execution
  }
};

exports.fetchGroupChats = async (req, res) => {
  try {
    Chat.find({
      users: { $elemMatch: { $eq: req.user._id } }, 
      isGroupChat: true, 
    })
      .populate("users", "firstName lastName imageUrl gender") 
      .populate("latestMessage") 
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.author",
          select: "firstName lastName imageUrl",
        });
        res.status(200).json(results); 
      });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message }); // Handles any error occurred during execution
  }
};


// -------------------------------------------------------------------------------------------------------------------------------------- POST /api/create-group
/**
 * Creates a new group chat for a given class ID and chat name.
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The newly created chat object.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.createGroupChat = async (req, res) => {
  // Extract the class ID and chat name from the request

  const { classId } = req.params;
  const { chatName } = req.body;

  try {
    // Find the class by its ID
    const classe = await ClassFaculty.findById(classId);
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
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The updated chat group.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.renameGroupe = async (req, res) => {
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
 * @author Med Aziz Guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.removeUserFromGroup = async (req, res) => {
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
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object containing chatId and userId in the request body
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Object} - The updated chat object with the newly added user
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.addToGroup = async (req, res) => {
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


exports.getChatById = async (req, res) => {
  try {
    let chatRoom = await Chat.findById(req.params.roomId)
      .populate({
        path: 'users',
        select: 'firstName lastName imageUrl gender'
      })
      .populate("groupAdmin", "-password")
      .populate("latestMessage") 

    if (!chatRoom) {
      return res.status(404).send("Chat room not found");
    }

    res.status(200).send(chatRoom);
  } catch (error) {
    console.error("Error fetching chat room:", error);
    res.status(500).send("Internal server error");
  }
};


exports.createDefaultGroupChat = async (req, res) => {
  const { classId , facilityId } = req.params;

  try {

    const facility = await Facilty.findById(facilityId);
    let classe;
    if(!facility){
      return res.status(404).json({ error: "user without Facility" });
    }
    else{
      
      if(facility.type == 'faculty'){
         classe = await ClassFaculty.findById(classId);
        if (!classe) {
          return res.status(404).json({ error: "Class not found" });
        }
      }
      else if(facility.type =='centreDeFormation'){
         classe = await ClassTc.findById(classId);
        if (!classe) {
          return res.status(404).json({ error: "Class not found" });
        }
      }

      else{
        return res.status(400).json({ error: "type facility unkown" });
      }

    }
    
    const chat = await findOrCreateGroupChat(classe,false,null);
    res.status(201).json(chat);

  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

async function findOrCreateGroupChat(classe, isInstructor, userId) {

  const existingChat = await Chat.findOne({ chatName: classe.name }).populate({
    path: 'users',
    select: 'firstName lastName imageUrl gender'
  })
  .populate("groupAdmin", "-password")
  .populate("latestMessage") ;
  
  if (existingChat) {
    const userExists = existingChat.users.includes(userId);
    
    if (!userExists && userId) {
      if (isInstructor) {
        existingChat.users.push(userId);
      }
      return await existingChat.save();
    }

    return existingChat;
  }

  let users = classe.students;
  if (isInstructor) {
    users.push(userId); 
  }

  const newChat = new Chat({
    chatName: classe.name,
    isGroupChat: true,
    users: users,  
    groupAdmin: classe.teachings,
  });

  return await newChat.save();
}


exports.createDefaultGroupChatInstructor = async (req, res) => {
  const { userId , facilityId } = req.params;

  try {
    const facility = await Facilty.findById(facilityId);
    let classes;
    if(!facility){
      return res.status(404).json({ error: "user without Facility" });
    }
    else{
      if(facility.type =='faculty'){
        const userTeachings = await Teaching.find({ instructor: userId });
        const teachingIds = userTeachings.map(teaching => teaching._id);
    
        classes =await ClassFaculty.find({ teachings: { $in: teachingIds } })
          .populate({
            path: 'teachings',
            match: { instructor: userId }, 
            populate: { path: 'instructor' }
          });
      }
      else{
        classes =await ClassTc.find({
          subjects_instructors: {
            $elemMatch: { instructor: userId }
          }
        });
      }
    }
    const createdChats = [];
    for (const classe of classes) {
      const chat = await findOrCreateGroupChat(classe,true,userId);
      createdChats.push(chat); 
    }
    createdChats.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    res.status(201).json(createdChats);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};


exports.createGroupChatResponsable = async (req, res) =>{
  try{
      const {users,groupName} = req.body;
      const role = req.user.role;

      // if(role !='responsable'){
      //   return res.status(401).send("you are not allowed to create group");
      // }
      if(users.length<0){
        return res.status(400).send("can not create group without users");
      }
      users.push(req.user._id)
      const newChat = new Chat({
        chatName: groupName,
        isGroupChat: true,
        users: users,  
        groupAdmin: [req.user._id],
      });

      const savedChat = await newChat.save();

      res.status(200).send(savedChat);
  }
  catch(err){
    res.status(500).send("internal server error"+err);
  }
}



