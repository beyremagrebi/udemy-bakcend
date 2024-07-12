const User = require("../models/User")

exports.updateRole = async (req, res) => {
  try {
    let user = await User.findById(req.user._id)
    user.role = req.body.role
    await user.save()
      .then((u) => res.json({ user: u }))
      .catch(err => res.status(400).json({ message: err.message }))
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}