const rm = new (require("../../utils/RouteManager"))()

const {
  getAllMessages,
  sendMessage,
  sendMessagesToClasse,
  sendMessageToUsers,
  readMessage,
  getLatestMessageReadByUser
} = require("../controllers/messageController")

// GET /api/message/:chatId
rm.get("/message/:chatId", getAllMessages)

// POST /api/message
rm.post("/message", sendMessage),


rm.post("/send-message-to-classe", sendMessagesToClasse)

rm.post("/send-message-to-users", sendMessageToUsers)

rm.patch("/read-message/:messageId", readMessage)
rm.get("/get-last-message-readed/:userId/:roomId", getLatestMessageReadByUser)

module.exports = rm
