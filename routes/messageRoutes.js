const {
    getAllMessages,
    sendMessage,
} = require("../controllers/messageController");
const verifyToken = require("../middlewares/guardAuth.js");


const route = require("express").Router();
//------------------------------------------------------------------------------------------------------------------------------------GET /api/message/:chatId
route.get("/message/:chatId", verifyToken, getAllMessages);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/message
route.post("/message", verifyToken, sendMessage);

module.exports = route;