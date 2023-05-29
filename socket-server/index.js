const io = require("socket.io")(8800, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:3000",
  },
});
const connectedUsers = new Map();
io.on("connection", (socket) => {
  console.log("connected to socket.io");

  socket.on("setup", (userData) => {
    socket.join(userData._id);
    console.log("userData", userData._id);
    socket.emit("connected");
    connectedUsers.set(userData._id, {
      socketId: socket.id,
      status: "online",
    });
    console.log("connected useres", connectedUsers);
  });

  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User Joined Room: " + room);
  });

  socket.on("typing", (room) => socket.in(room).emit("typing"));
  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

  socket.on("new message", (newMessageRecieved) => {
    var chat = newMessageRecieved.chat;

    if (!chat.users) return console.log("chat.users is not defined");

    chat.users.forEach((user) => {
      if (user._id == newMessageRecieved.sender._id) return;
      socket.in(user._id).emit("message recieved", newMessageRecieved);
    });
  });
  socket.on("disconnect", () => {
    // Find the user in the connectedUsers map and set their status to offline
    for (let [userId, user] of connectedUsers.entries()) {
      if (user.socketId === socket.id) {
        user.status = "offline";
        connectedUsers.set(userId, user);
        console.log(userId + " disconnected");
        break;
      }
    }
  });
  socket.off("setup", () => {
    console.log("User Disconnected");
    socket.leave(userData._id);
  });
});
