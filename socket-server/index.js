const io = require("socket.io")(8800, {
  cors: {
    origin: "http://localhost:3000",
  },
});

let activeUsers = [];

io.on("connection", (socket) => {
  let disconnectTimeout;

  // add new User
  socket.on("new-user-add", (newUserId) => {
    // if user is not added previously
    if (!activeUsers.some((user) => user.userId === newUserId)) {
      activeUsers.push({ userId: newUserId, socketId: socket.id });
      console.log("New User Connected", activeUsers);
    }
    // send all active users to new user
    io.emit("get-users", activeUsers);
  });

  socket.on("disconnect", () => {
    // delay the removal of the user from active users
    disconnectTimeout = setTimeout(() => {
      activeUsers = activeUsers.filter((user) => user.socketId !== socket.id);
      console.log("User Disconnected", activeUsers);
      // send all active users to all users
      io.emit("get-users", activeUsers);
    }, 3600000);
  });

  // cancel the removal if the user reconnects
  socket.on("reconnect", () => {
    clearTimeout(disconnectTimeout);
  });

  // send message
  socket.on("send-message", (data) => {
    const { receiverId } = data;
    const user = activeUsers.find((user) => user.userId === receiverId);
    console.log("Sending from socket to:", receiverId);
    console.log("Data:", data);
    if (user) {
      io.to(user.socketId).emit("receive-message", data);
    }
  });

  // emit initial list of active users to the newly connected user
  socket.emit("get-users", activeUsers);
});

/* 
  Salle{
    1-create
    2-get-All
    3-get-one
    4-update-salle
    5-delete-salle
  }

  departement{
    1-create
    2-get-All
    3-get-one
    4-update-departement
    5-delete-departement
  }
  Responsable{
    1-create
    2-get-All
    3-get-one
    4-update-Responsable
    5-delete-Responsable
  }
  Social Media (Friend List) for mobile{
    1-send-invitation
    2-accept-invitation
    3-reject-invitation
    4-get the invitation you send it
    5-get the invitation eli jewek
    6- remove friend
  }
  Social Media (Posts) for mobile {
    1-create post
    2-get-all-posts
    3-get post by id
    4-update post
    5-delete post
    6-like-post
    7-unlike-post
    8-add-comment in post
    9-update comment
    10-delete-comment
    11-get all the posts friends and admin 
  }
*/
