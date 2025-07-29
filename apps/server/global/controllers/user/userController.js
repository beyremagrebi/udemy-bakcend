const User = require("../../models/User")
const generateTokens = require("../../../utils/generateTokens")
const { SuccessResponse } = require("../../../utils/response")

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

exports.getById = async (req, res) => {
  try {
    const user = await User.findById(req.query._id)
      .populate({
        path: "ownedFacilities",
        select: "_id name type logoUrl"
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(new SuccessResponse(user));
  } catch (error) {
    console.error("Error in getById:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};