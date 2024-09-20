const rm = new (require("../../utils/RouteManager"))()

const {
  getAllMessages,
  sendMessage,
  sendMessagesToClasse,
  sendMessageToUsers,
} = require("../controllers/messageController")

// GET /api/message/:chatId
rm.get("/message/:chatId", getAllMessages)

// POST /api/message
rm.post("/message", sendMessage)

rm.post("/send-message-to-classe", sendMessagesToClasse)

rm.post("/send-message-to-users", sendMessageToUsers)

module.exports = rm