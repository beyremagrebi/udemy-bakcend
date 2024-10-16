const User = require("../../models/User")
const generateTokens = require("../../../utils/generateTokens")

exports.swapAccount = async (req, res) => {
  const { responsibleId, accountEmail } = req.body

  let responsibleUser = await User.findById(responsibleId)

  if (!responsibleUser) return res.status(401).json({ message: "Responsible user does not exist" })

  let existingUser = await User.findOne({
    email: { $regex: new RegExp("^" + accountEmail.toLowerCase() + "$", "i") },
  }).populate("rule")

  if (!existingUser) return res.status(401).json({ message: "Email does not exist" })

  return res.json(await generateTokens(existingUser))
}