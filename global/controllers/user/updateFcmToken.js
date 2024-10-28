const User = require("../../models/User");
const mongoose = require('mongoose');

exports.updateFcmTokenOfUser = async (req,res) => {
  try {
    const userId = req.params.userId;
    const { fcmToken } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).send({ message: 'Invalid user ID' });
  }

    const user = await User.findByIdAndUpdate(
      userId,
      { fcmToken: fcmToken },
      { new: true }
    );

    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.status(200).send(user);
  }
  catch (e) {
    res.status(500).send("Internal server hot")
  }
}
