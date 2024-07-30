const mongoose = require('mongoose');
const InvoicesConfig = require('../../models/InvoicesConfig');
const Enterprise = require('../../models/Enterprise');


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
const getInvoicesConfigById = async (req, res, next) => {

  const { invoicesConfigId, enterpriseId } = req.query;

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

    let invoicesConfig;

    if (invoicesConfigId) {
      // gurad
      if (!mongoose.isValidObjectId(invoicesConfigId)) {
        return res.status(400).json({ message: "invalid invoices config id" });
      }

      invoicesConfig = await InvoicesConfig.findById(invoicesConfigId);
    }
    
    if (enterpriseId && !invoicesConfig) {
      // gurad
      if (!mongoose.isValidObjectId(enterpriseId)) {
        return res.status(400).json({ message: "invalid enterprise id" });
      }

      const enterprise = await Enterprise.findById(enterpriseId, { invoicesConfigId: true, logoUrl: true }).populate('invoicesConfigId');
      if (enterprise) {
        invoicesConfig = enterprise.invoicesConfigId;
        invoicesConfig._doc.theme.logoUrl = enterprise.logoUrl;
      };
    }



    if(req.user?.role === "super-admin" || req.user?.role === "commercial"){
      // invoicesConfig._doc.theme.logoUrl = "default-enterprise-icon.jpg";
      invoicesConfig._doc.theme.logoUrl = "proservice_training_company_logo.jpeg";
    }
    else if (invoicesConfig && invoicesConfig._doc.theme.logoUrl === undefined) {
      const enterprise = await Enterprise.findById(invoicesConfig.enterpriseId, { logoUrl: true });
      invoicesConfig._doc.theme.logoUrl = enterprise.logoUrl;
    }

    if (invoicesConfig) {
      res.status(200).json(invoicesConfig);
    } else {
      res.status(400).json({ message: 'there is no invoices configuration with the given ids' });
    }

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal server error" });
  }

};


module.exports = { getInvoicesConfigById };