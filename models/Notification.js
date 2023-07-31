const mongoose = require('mongoose');

const notifSchema = new mongoose.Schema({
    userId:{type:mongoose.Types.ObjectId,ref:"User"},
    title:{type:String},
    body:{type:String},
    screen:{type:String},
    image:{type:String}
})

const Notification = mongoose.model("Notification",notifSchema)
module.exports = Notification;