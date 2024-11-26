const PayementSharedSubject = require("../models/PayementSharedSubject")
const SharedSubject = require("../models/SharedSubject")

exports.createPayement = async (req, res) => {
  const { sharedSubjectId } = req.params
  try {
    const user = req.user
    const sharedSubject = await SharedSubject.findById(sharedSubjectId)
    if (!sharedSubject) {
      return res.status(404).json({ message: "Shared Subject not found" })
    }
    const payement = await PayementSharedSubject.create({
      studentId: user._id,
      sharedSubjectId,
      payementType: req.body.payementType,
      rib: req.body.rib,
      files: req.body.files,
    })

    res.status(201).json(payement)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal Server Error" })
  }
}
