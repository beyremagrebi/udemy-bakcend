const NotificationChat = require('../models/chatNotification')

exports.getChatNotification = async (req,res)=>{

  try{
    const chatNotif = await NotificationChat.find({status:"unread" , userId:req.user._id})

    res.status(200).send(chatNotif);
  }
  catch(err){
    res.send(200).send("internal server error")
  }

}

exports.getChatNotificationByRoom = async (req,res)=>{

  try{
    const chatNotif = await NotificationChat.find({status:"unread" , userId:req.user._id,roomId:req.params.roomId})

    res.status(200).send(chatNotif);
  }
  catch(err){
    res.send(200).send("internal server error")
  }

}

exports.readNotification = async (messageId , roomId,userId, isGroupChat) => {
  try {
    var type = 'private';
    if(isGroupChat === true){
      type = 'group'
    }
    const updatedNotificatin = await NotificationChat.updateMany(
      { userId, type: type, status: 'unread', roomId },
      { $set: { status: 'read' } }
    );
    return updatedNotificatin;
  } catch (err) {
    console.error("Error in readNotification function:", err);
    throw err;
  }
};

