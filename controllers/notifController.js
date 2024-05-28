const Notification = require('../models/Notification')

exports.createNotification = async (req, res) => {

  const { userId,fromUser,title, body, screen, image,type } = req.body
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

exports.getAllNotification = async (req, res) => {
  const userId = req.user._id
  try {
    const notif = await Notification.find({ userId })
    res.status(200).json(notif.reverse())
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
