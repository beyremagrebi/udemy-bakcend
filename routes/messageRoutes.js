const {
  getAllMessages,
  sendMessage,
} = require("../controllers/messageController");

const route = require("express").Router();
//------------------------------------------------------------------------------------------------------------------------------------GET /api/message/:chatId
route.get("/message/:chatId", getAllMessages);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/message
route.post("/message", sendMessage);

module.exports = route;
