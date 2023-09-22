const Enterprise = require("../../models/Enterprise.js");
const User = require("../../models/User.js");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
module.exports = async (req, res, next) => {
  try {
    // only the super admin or the commercial is authorized to get all the enterprises
    // authorization part
    // const admin = await User.findById(req.user['_id']);
    // if(!admin || (admin.role !== 'super-admin' && admin.role !== 'commercial')) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }
    const enterprises = await Enterprise.find().populate(
      {
        path: "enterpriseAdmin",
        select: "firstName lastName email imageUrl"
      }
    ).populate({
      path: "addedBy",
      select: "firstName lastName email imageUrl"
    }).populate({
      path:"facilities",
      select:"name type serialNumber"
    });
    res.status(200).json(enterprises);
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "internal server error" });
  }
};