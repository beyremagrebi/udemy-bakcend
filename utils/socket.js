const socketIO = require("socket.io");

let connectedSockets = [];

function configureSocket(server) {
  const io = socketIO(server);

  io.on("connection", (socket) => {
    connectedSockets.push(socket);

    socket.on("disconnect", () => {
      const socketIndex = connectedSockets.indexOf(socket);
      if (socketIndex !== -1) {
        connectedSockets.splice(socketIndex, 1);
      }
    });
  });

  return io;
}

function emitStatus(userId, status) {
  connectedSockets.forEach((socket) => {
    if (socket.userId === userId) {
      socket.emit("status", status);
    }
  });
}

module.exports = { configureSocket, emitStatus };
