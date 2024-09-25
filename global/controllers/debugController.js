const generateTokens = require("../../utils/generateTokens")

const User = require("../models/User")
const Facility = require("../models/Facility")
const { SuccessResponse } = require("../../utils/response")

exports.login = async (req, res) => {
  let existingUser = await User.findOne({
    email: { $regex: new RegExp("^" + req.body.email.toLowerCase() + "$", "i") },
  }).populate("rule")

  if (!existingUser) return res.status(401).json({ message: "Email dosent exist" })

  res.json(await generateTokens(existingUser))
}

exports.getUsers = async (req, res) => {
  return res.json(await User.find())
}

exports.getFacilityById = async (req, res) => {
  return res.json(await Facility.findById(req.params.facilityId))
}

exports.updateUserRole = async (req, res) => {
  let { userId, role } = req.body

  let user = await User.findById(userId)
  user.role = role
  return res.json(new SuccessResponse(await user.save()))
}

exports.updateUserClass = async (req, res) => {
  let { userId, classId } = req.body

  let user = await User.findById(userId)
  user.classe = classId
  return res.json(new SuccessResponse(await user.save()))
}