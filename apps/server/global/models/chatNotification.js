const mongoose = require('mongoose');

const notifSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User" },
  fromUser: { type: mongoose.Types.ObjectId, ref: "User" },
  roomId: { type: mongoose.Types.ObjectId, ref: "Chat" },
  title: { type: String },
  body: { type: String },
  image: { type: String },
  status: {
    type: String,
    enum: ["read", "unread"],
    default: "unread"
  },
  type: {
    type: String,
    enum: ['private', 'group'],
    required : true
  }
},
  { timestamps: true }
)

const NotificationChat = mongoose.model("NotificationChat", notifSchema, "notifications-chat", { strict: false })
module.exports = NotificationChat;
