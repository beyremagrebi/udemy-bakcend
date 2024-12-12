const Classe = require('../../training-center/models/Classe')
const { getAdmin } = require('../../utils/notifications/initalize_firebase')
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.createNotification = async (req, res) => {

  const { userId, fromUser, title, body, screen, image, type } = req.body
  try {
    const newNotif = new Notification({
      userId,
      fromUser,
      title,
      body,
      screen,
      image,
      type,

    })
    const savedNotif = await newNotif.save()
    res.status(201).json(savedNotif)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.createMultipleNotifications = async (req, res) => {
  const { users, fromUser, title, body, screen, image, type } = req.body
  try {
    const notificationsToCreated = [];
    for (const user of users) {
      const newNotif = new Notification({
        userId: user,
        fromUser,
        title,
        body,
        screen,
        image,
        type,
      })
      notificationsToCreated.push(newNotif)
    }
    const savedNotif = await Notification.insertMany(notificationsToCreated)
    res.status(201).json(savedNotif)
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" })
  }

}

exports.createNotificationWithClasse = async (req, res) => {
  const { classe, fromUser, title, body, screen, image, type } = req.body;
  try {
    const classeFind = await Classe.findById(classe);
    if (!classeFind) return res.status(404).json({ message: "Classe not found" });

    const users = classeFind.students;
    const notificationsToCreated = [];
    for (const user of users) {
      const newNotif = new Notification({
        userId: user,
        fromUser,
        title,
        body,
        screen,
        image,
        type,
      })
      notificationsToCreated.push(newNotif)
    }
    const savedNotif = await Notification.insertMany(notificationsToCreated)
    res.status(201).json(savedNotif)
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" })
  }
}

exports.getAllNotification = async (req, res) => {
  const userId = req.user._id

  try {
    const notif = await Notification.find({
      userId: userId,
      type: { $ne: 'chat' }
    })
    console.log(notif);
    if (!notif) return res.status(404).json({ message: "No notification found" })
    return res.status(200).json(notif.reverse())
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.getAllChatNotification = async (req, res) => {
  const userId = req.user._id
  try {
    const notif = await Notification.find({
      userId: userId,
      type: 'chat'
    });

    console.log(notif)
    return res.status(200).json(notif.reverse())
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.updateNotification = async (req, res) => {
  const { notifId } = req.params;
  try {
    const notification = await Notification.findByIdAndUpdate(
      notifId,
      { $set: req.body },
      { new: true }
    )
    res.status(200).json(notification)
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}


exports.pushNotificationToAllUsers = async (req,res) => {
  try {
    const admin = getAdmin();
    const data = req.body;
    const { channelId} = req.query;

    
const users = await User.find({}, { fcmToken: 1, _id: 0 });

const fcmTokens = users
  .map(user => user.fcmToken)
  .filter(token => typeof token === 'string' && token.trim().length > 0);


    if (fcmTokens.length === 0) {
      console.log('No FCM tokens found');
      return res.status(400).send({
        message :"No FCM tokens found"
      })
    }

    const message = {
      notification: {
        title: data.title,
        body: data.body,
       
      },
      android:{
        notification: {
         channelId:channelId
        },
        
      },
      tokens: fcmTokens,
    };

    try {
      const response = await admin.messaging().sendMulticast(message);
      return res.status(200).send({
        message:`${response.successCount} messages were sent successfully`
      })
    } catch (error) {
      console.error('Error sending message:', error);
    }

  } catch (e) {
    console.error('Error fetching FCM tokens:', e);
  }
}

exports.pushNotificationToOneUser = async (req, res) => {
  try {
    const admin = await getAdmin();
    const data = req.body;
    const {channelId, fcmToken  } = req.query;

    if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
      return res.status(200).send({
        message: "The user appears to be offline and cannot receive notifications at this time."
      });
    }
    

    const message = {
      android:{
        notification: {
         channelId:channelId
        },
        
      },
      notification:{
        title: data.title,
        body: data.body,

      },
      token: fcmToken,
    }; 

    
    

    try {
      const response = await admin.messaging().send(message);
      return res.status(200).send({
        message: `Notification sent successfully with message ID: ${response}`
      });
    } catch (error) {
      console.error('Error sending message:', error);
      return res.status(500).send({
        message: "Failed to send notification",
        error: error.message,
      });
    }

  } catch (e) {
    console.error('Error in pushNotificationToOneUser:', e);
    return res.status(500).send({
      message: "An unexpected error occurred",
      error: e.message,
    });
  }
};
exports.deleteNotification = async (req, res) => {
  const { id } = req.params;
  try {
    await Notification.findByIdAndDelete(id)
    res.status(200).json({ message: "Notification deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" })
  }
}
exports.sendNotif = async (title,body,channelId,fcmToken) => {
  try {
    const admin = await getAdmin();

    if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
      // return res.status(200).send({
      //   message: "The user appears to be offline and cannot receive notifications at this time."
      // });
    }
    

    const message = {
      android:{
        notification: {
         channelId:channelId
        },
        
      },
      notification:{
        title: title,
        body: body,

      },
      token: fcmToken,
    }; 

    
    

    try {
     await admin.messaging().send(message);
      //  res.status(200).send({
      //   message: `Notification sent successfully with message ID: ${response}`
      // });
    } catch (error) {
      console.error('Error sending message:', error);
      // return res.status(500).send({
      //   message: "Failed to send notification",
      //   error: error.message,
      // });
    }

  } catch (e) {
    console.error('Error in pushNotificationToOneUser:', e);
    // return res.status(500).send({
    //   message: "An unexpected error occurred",
    //   error: e.message,
    // });
  }
};




