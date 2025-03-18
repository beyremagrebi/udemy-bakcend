const mongoose = require('mongoose');

const notifSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User" },
  fromUser: { type: mongoose.Types.ObjectId, ref: "User" },
  title: { type: String },
  body: { type: String },
  screen: { type: String },
  image: { type: String },
  status: {
    type: String,
    enum: ["read", "unread"],
    default: "unread"
  },
  type: {
    type: String,
    enum: ['invitation', 'comment', 'react', 'chat', 'meet','Lesson','Assignment','Quiz','Exam','Event','Notification'],
    required: true
  }
},
  { timestamps: true }
)

const Notification = mongoose.model("Notification", notifSchema)
module.exports = Notification;
