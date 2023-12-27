const mongoose = require("mongoose");

const User = require("../../models/User.js");
const Enterprise = require("../../models/Enterprise.js");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
module.exports = async (req, res, next) => {
  const enterpriseId = req.params["id"];
  // if our user has one of this roles he need to a member of the same enterprise otherwise if he is a super-admin or a commercial he have permission to access without any check
  const AUTHORIZED_ROLES = new Set([
    "company-admin",
    "admin",
    "editor",
    "instructor",
    "student",
    "responsable",
  ]);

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