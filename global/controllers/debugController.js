const generateTokens = require("../../utils/generateTokens")

const User = require("../models/User")
const Facility = require("../models/Facility")
const { SuccessResponse } = require("../../utils/response")
const ClassFaculty = require("../../faculty/models/Classe")
const ClassTC = require("../../training-center/models/Classe")

exports.login = async (req, res) => {
  let existingUser = await User.findOne({
    email: { $regex: new RegExp("^" + req.body.email.toLowerCase() + "$", "i") },
  }).populate("rule")

  if (!existingUser) return res.status(401).json({ message: "Email does not exist" })

  res.json(await generateTokens(existingUser))
}

exports.getUsers = async (req, res) => {
  return res.json(await User.find())
}

exports.getFacilityById = async (req, res) => {
  return res.json(await Facility.findById(req.query.facilityId))
}

exports.getClassesByFacility = async (req, res) => {
  let { facilityId } = req.query

  const facility = await Facility.findById(facilityId)

  if (!facility) return res.status(401).json({ message: "Facility does not exist" })

  switch (facility.type) {
    case "faculty" :
      return res.json(new SuccessResponse(await ClassFaculty.find({ scholarityConfigId: facility.scholarityConfigId })))
    case "centreDeFormation":
      return res.json(new SuccessResponse(await ClassTC.find({ scholarityConfigId: facility.scholarityConfigId })))
    default :
      return res.status(401).json({ message: "Facility does not exist" })
  }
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