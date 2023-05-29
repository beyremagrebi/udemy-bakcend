const route = require("express").Router();
const {
  createChat,
  createChatinSameEnterprise,
  createGroupChat,
  fetchChats,
  getUserChats,
} = require("../controllers/chatController");

route.post("/create-chat", createChat);
route.get("/get-chats/:id", fetchChats);
route.post("/create-group", createGroupChat);

module.exports = route;
