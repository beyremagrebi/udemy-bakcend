const fs = require('fs');
const path = require("path");
const mongoose = require("mongoose");

const Enterprise = require("../../models/Enterprise.js");
const { deleteFiles } = require("../../../utils/fileUtils.js");
const { cacheUpdate } = require("../../controllers/cacheController.js");
const { deletedUserFunction } = require("../../controllers/user");
const InvoicesConfig = require("../../models/InvoicesConfig.js");
const Licence = require("../../models/Licence.js");
const Facility = require('../../models/Facility.js');


//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
module.exports = async (req, res) => {
  try {
    // only the super-admin and the commercial are authorized to delete an entreprise...
    // const admin = await User.findById(req.user['_id']);
    // if(!admin || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial')) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }
    const id = req.params.id;
    const enterprise = await Enterprise.findById(id);

    if (!mongoose.isValidObjectId(id) || !enterprise) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    // delete the enterprise users...
    [enterprise.enterpriseAdmin, ...enterprise.users].forEach(async (userId) => {
      try {
        await deletedUserFunction(userId.toString());
      } catch (error) {
        return error
      }
    });

    // delete the enterprise facilities...
    enterprise.facilities.forEach(async (facilityId) => {
      try {
        // todo delete also the invoices config related to that facility...
        const facility = await Facility.findById(facilityId);
        const invoicesConfig = await InvoicesConfig.findById(facility.invoicesConfigId);

        facility.deleteOne();
        invoicesConfig.deleteOne();
      } catch (error) {
        return error;
      }
    });

    // TO-CHANGE: delete the enterprise invoices config
    // await InvoicesConfig.findOneAndDelete(enterprise.invoicesConfigId);

    // delete the enterprise licence
    await Licence.findOneAndDelete(enterprise.licenceId);

    // delete the enterprise files folder in files...
    fs.rm(path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`), { recursive: true }, (err) => {
      if (err) throw err;
    });

    await enterprise.deleteOne();

    // delete the enterprise files in uploads...
    const delEntFiles = (req.query.withFiles && req.query.withFiles === "false") ? false : true;
    if (delEntFiles) {
      const entFilePaths = [enterprise.logoUrl, ...enterprise.files].map(filename => path.join(process.env.UPLOADS_FOLDER, filename));
      deleteFiles(entFilePaths);
    }

    // cache sync ...
    cacheUpdate("DELETE", [{ key: enterprise.email.toLowerCase() }, { key: enterprise.serialNumber }, { key: enterprise.name.toLowerCase() }]);

    return res.status(201).json({ message: `enterprise with id ${id} deleted successfully` });

  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
