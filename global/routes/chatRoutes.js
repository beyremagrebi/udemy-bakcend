const rm = new (require("../../utils/RouteManager"))()

const {
  createChat,
  createGroupChat,
  fetchChats,
  addToGroup,
  removeUserFromGroup,
  renameGroupe,
  createDefaultGroupChat,
  getChatById,
  createDefaultGroupChatInstructor,
  createGroupChatResponsable
} = require("../controllers/chatController")


// POST /api/create-chat
rm.post("/create-chat", createChat)
// GET /api/get-chats/:id
rm.get("/get-chats", fetchChats)
// POST /api/create-group
rm.post("/create-group", createGroupChat)
// PUT /api/rename-group/:adminId
rm.put("/rename-group/:adminId", renameGroupe)
// PUT /api/add-user/:adminId
rm.put("/add-user/:adminId", addToGroup)
// PUT /api/remove-user/:adminId
rm.put("/remove-user/:adminId", removeUserFromGroup)


/// Group Chat

rm.post("/create-default-group/:classId/:facilityId", createDefaultGroupChat)
rm.post("/create-default-group-instructor/:userId/:facilityId", createDefaultGroupChatInstructor)

rm.post("/create-group-reponsable", createGroupChatResponsable)



rm.get("/get-chats/:roomId", getChatById)

module.exports = rm
