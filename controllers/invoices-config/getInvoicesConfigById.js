const mongoose = require('mongoose');
const InvoicesConfig = require('../../models/InvoicesConfig');

const getInvoicesConfigById = async (req, res, next) => {

  const id = req.params.invoicesConfigId;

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
    
    // only the super admin, the commercial and the enterprise members are authorized
    // const user = await User.findById(req.user['_id']);
    // if(!user || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString())) {
    //   console.log(user.role, user.enterprise);
    //   return res.status(401).json({ message: 'you are unauthorized'});
    // }

    // gurad
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid invoices config id" });
    }

    const invoicesConfig = await InvoicesConfig.findById(id);

    if (!invoicesConfig) {
      return res
        .status(400)
        .json({ message: 'there is no invoices configuration with the given id' });
    }

    res.status(200).json(invoicesConfig);


  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal server error" });
  }

};


module.exports = { getInvoicesConfigById };