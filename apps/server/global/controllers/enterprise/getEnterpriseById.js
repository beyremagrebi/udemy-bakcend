const mongoose = require("mongoose");

const Enterprise = require("../../models/Enterprise.js");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
module.exports = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params["id"])) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    // only the super admin, the commercial and the enterprise members are authorized
    // const user = await User.findById(req.user['_id']);
    // if(!user || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString())) {
    //   console.log(user.role, user.enterprise);
    //   return res.status(401).json({ message: 'you are unauthorized'});
    // }

    const enterprise = await Enterprise.findById(req.params["id"]).populate(
      {
        path: "enterpriseAdmin",
        select: "firstName lastName email imageUrl"
      }
      ).populate({
        path: "addedBy",
        select: "firstName lastName email imageUrl"
      }).populate({
        path: 'invoicesConfigId',
        select: '-enterpriseId -createdAt -updatedAt'
      });
      // console.log(enterprise)
    if (enterprise) {
      return res.status(200).json(enterprise);
    } else {
      return res
        .status(400)
        .json({ message: "there is no enterprise with the given id" });
    }
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "Internal server error" });
  }
};