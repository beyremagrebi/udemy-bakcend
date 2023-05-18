const socketIOClient = require("socket.io-client");
const socket = socketIOClient("http://localhost:4000"); // Replace with your server URL

socket.on("connect", () => {
  console.log("Socket connected");
});

socket.on("disconnect", () => {
  console.log("Socket disconnected");
});
