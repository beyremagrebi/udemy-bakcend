const Enterprise = require("../../models/Enterprise.js");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
module.exports = async (req, res) => {
  const { page, limit } = req.pagination;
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
    })  
    .skip((page - 1) * limit)
    .limit(limit);
    const totalEntreprises = await Enterprise.countDocuments();
    res.status(200).json({
      data: enterprises,
      totalPages: Math.ceil(totalEntreprises / limit),
      currentPage: page,
    });
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "internal server error" });
  }
};