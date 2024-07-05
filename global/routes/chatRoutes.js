const rm = new (require("../../utils/RouteManager"))()

const {
  createChat,
  createGroupChat,
  fetchChats,
  addToGroup,
  removeUserFromGroup,
  renameGroupe,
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

module.exports = rm