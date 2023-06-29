// create an instance of socket.io and configure it
const io = require("socket.io")(8800, {
    pingTimeout: 60000, // set the ping timeout to 60 seconds
    cors: {
        origin: "*", // allow all connections
    },
});
// create a Map to keep track of connected users
const connectedUsers = new Map();
// listen for connections to the socket.io server
io.on("connection", (socket) => {
    console.log("connected to socket.io");
    // listen for the "setup" event, which is emitted by the client when they connect
    socket.on("setup", (userData) => {
        // join the room with the user's id
        socket.join(userData._id);
        console.log("userData", userData._id);
        // emit a "connected" event back to the client
        socket.emit("connected");
        // add the user to the connectedUsers map
        connectedUsers.set(userData._id, {
            socketId: socket.id,
            status: "online",
        });
        console.log("connected useres", connectedUsers);
    });
    // listen for the "join chat" event, which is emitted by the client when they join a chat room
    socket.on("join chat", (room) => {
        socket.join(room);
        console.log("User Joined Room: " + room);
    });
    // listen for the "typing" event, which is emitted by the client when they start typing
    socket.on("typing", (room) => socket.in(room).emit("typing"));
    // listen for the "stop typing" event, which is emitted by the client when they stop typing
    socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

    // listen for the "new message" event, which is emitted by the client when they send a new message
    socket.on("new message", (newMessageRecieved) => {
        var chat = newMessageRecieved.chat;

        if (!chat.users) return console.log("chat.users is not defined");

        // send the new message to all users in the chat except for the sender
        chat.users.forEach((user) => {
            if (user._id == newMessageRecieved.sender._id) return;
            socket.in(user._id).emit("message recieved", newMessageRecieved);
        });
    });
    // listen for the "disconnect" event, which is emitted by the client when they disconnect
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
    // stop listening for the "setup" event when the client disconnects
    socket.off("setup", () => {
        console.log("User Disconnected");
        socket.leave(userData._id);
    });
});                console.log(userId + " disconnected");
                break;
            }
        }
    });
    // stop listening for the "setup" event when the client disconnects
    socket.off("setup", () => {
        console.log("User Disconnected");
        socket.leave(userData._id);
    });
});