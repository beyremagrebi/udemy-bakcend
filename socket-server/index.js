const io = require("socket.io")(8800, {
  cors: {
    origin: "*",
  },
});

// Map to store active users and their socket IDs
let activeUsers = new Map();

// Map to store active group chats and their participants
let activeGroupChats = new Map();

io.on("connection", (socket) => {
  let disconnectTimeout;

  // Add new user
  socket.on("new-user-add", (newUserId) => {
    // If user is not added previously
    if (!activeUsers.has(newUserId)) {
      activeUsers.set(newUserId, socket.id);
      console.log("New User Connected", activeUsers);
    }
    // Send all active users to the new user
    io.emit("get-users", Array.from(activeUsers.keys()));
  });

  // Join group chat
  socket.on("join-group-chat", (groupId, userId) => {
    // If group chat is active and user is part of the group
    if (
      activeGroupChats.has(groupId) &&
      activeGroupChats.get(groupId).includes(userId)
    ) {
      // Join the socket room for the group chat
      socket.join(groupId);
      console.log(`User ${userId} joined group chat ${groupId}`);
    }
  });

  // Leave group chat
  socket.on("leave-group-chat", (groupId, userId) => {
    // If group chat is active and user is part of the group
    if (
      activeGroupChats.has(groupId) &&
      activeGroupChats.get(groupId).includes(userId)
    ) {
      // Leave the socket room for the group chat
      socket.leave(groupId);
      console.log(`User ${userId} left group chat ${groupId}`);
    }
  });

  socket.on("disconnect", () => {
    // Delay the removal of the user from active users
    disconnectTimeout = setTimeout(() => {
      activeUsers.forEach((value, key) => {
        if (value === socket.id) {
          activeUsers.delete(key);
        }
      });
      console.log("User Disconnected", activeUsers);
      // Send all active users to all users
      io.emit("get-users", Array.from(activeUsers.keys()));
    }, 3600000);
  });

  // Cancel the removal if the user reconnects
  socket.on("reconnect", () => {
    clearTimeout(disconnectTimeout);
  });

  // Send message to user or group chat
  socket.on("send-message", (data) => {
    const { senderId, receiverId, groupId, message } = data;

    if (groupId) {
      // Group chat message
      if (
        activeGroupChats.has(groupId) &&
        activeGroupChats.get(groupId).includes(senderId)
      ) {
        io.to(groupId).emit("receive-group-message", {
          groupId,
          senderId,
          message,
        });
      } else {
        // Handle the case when the sender is not part of the group chat
        console.log("Sender is not part of the group chat");
      }
    } else {
      // Private message
      const receiverSocketId = activeUsers.get(receiverId);
      console.log("Sending private message from socket to:", receiverId);
      console.log("Data:", data);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receive-private-message", {
          senderId,
          message,
        });
      } else {
        // Handle the case when the receiver is not online or not in active users
        console.log("Receiver not online");
      }
    }
  });

  // Create or update group chat participants
  socket.on("update-group-chat-participants", (groupId, participants) => {
    activeGroupChats.set(groupId, participants);
    console.log("Group chat participants updated", activeGroupChats);
  });

  // Emit the initial list of active users to the newly connected user
  socket.emit("get-users", Array.from(activeUsers.keys()));
});
