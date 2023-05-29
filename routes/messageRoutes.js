const {
  getAllMessages,
  sendMessage,
} = require("../controllers/messageController");

const route = require("express").Router();

route.get("/message/:chatId", getAllMessages);
route.post("/message", sendMessage);

module.exports = route;
