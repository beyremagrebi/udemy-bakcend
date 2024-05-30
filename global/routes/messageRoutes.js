const {
    getAllMessages,
    sendMessage,
    sendMessagesToClasse,
    sendMessageToUsers,
} = require("../controllers/messageController");
const verifyToken = require("../../middlewares/guardAuth.js");


const route = require("express").Router();
//------------------------------------------------------------------------------------------------------------------------------------GET /api/message/:chatId
route.get("/message/:chatId", verifyToken, getAllMessages);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/message
route.post("/message", verifyToken, sendMessage);

route.post("/send-message-to-classe", verifyToken, sendMessagesToClasse);

route.post("/send-message-to-users", verifyToken, sendMessageToUsers);


module.exports = route;