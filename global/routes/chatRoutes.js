const route = require("express").Router();
const {
    createChat,
    createGroupChat,
    fetchChats,
    getUserChats,
    addToGroup,
    removeUserFromGroup,
    renameGroupe,
} = require("../controllers/chatController");
const verifyToken = require("../../middlewares/guardAuth.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-chat
route.post("/create-chat", verifyToken, createChat);
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-chats/:id
route.get("/get-chats", verifyToken, fetchChats);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-group
route.post("/create-group", createGroupChat);
//------------------------------------------------------------------------------------------------------------------------------------PUT /api/rename-group/:adminId
route.put("/rename-group/:adminId", renameGroupe); // Group Chat Admin
//------------------------------------------------------------------------------------------------------------------------------------PUT /api/add-user/:adminId
route.put("/add-user/:adminId", addToGroup); // Group Chat Admin
//------------------------------------------------------------------------------------------------------------------------------------PUT /api/remove-user/:adminId
route.put("/remove-user/:adminId", removeUserFromGroup); // Group Chat Admin

module.exports = route;