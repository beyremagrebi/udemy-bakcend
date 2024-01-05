const mongoose = require('mongoose');
const LicenceModel = require('../../models/Licence');

const getLicenceById = async (req, res, next) => {
  try {

    if (req.user.role !== 'super-admin' && req.user.role !== 'commercial') {
      return res.status(401).json({ message: "you are unauthorized!" });
    }

    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid licence id" });
    }
    
    if (req.user.role !== 'super-admin' && req.user.role !== 'commercial') {
      return res.status(401).json({ message: "you are unauthorized!" });
    }

    const licence = await LicenceModel.findById(id);

    if (!licence) {
      return res.status(400).json({ message: `Il n'y a pas une licence avec l'identifiant donné: ${id}`});
    }

    const licence_doc = licence.toJSON();
    
    // uncomment this for loop to transform dates from unix timestamp to stringified dates
    // for (let i = 0; i < licence_doc.activePeriods.length; i += 1) {
    //   console.log(licence.activePeriods[i]);
    //   licence_doc.activePeriods[i].startAt = new Date(licence_doc.activePeriods[i].startAt * 1000);
    //   licence_doc.activePeriods[i].endAt = new Date(licence_doc.activePeriods[i].endAt * 1000);
    // }
    

    return res.status(200).json({ ...licence_doc, history: licence_doc.history?.reverse() });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `Internal Server Error 500` });
  }
};

const getLicenceByEnterpriseId = async (req, res, next) => {
  try {

    if (req.user.role !== 'super-admin' && req.user.role !== 'commercial') {
      return res.status(401).json({ message: "you are unauthorized!" });
    }

    const id = req.params.enterpriseId;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: `l'identifiant d'entreprise donné: ${id} pas valid` });
    }
    console.debug(req.user);
    const licence = await LicenceModel.findOne({ enterpriseId: id });

    if (!licence) {
      return res.status(400).json({ message: `Il n'y a pas une licence avec l'identifiant d'entreprise donné: ${id}`});
    }

    const licence_doc = licence.toJSON();
    
    // uncomment this for loop to transform dates from unix timestamp to stringified dates
    /* for (let i = 0; i < licence_doc.activePeriods.length; i += 1) {
      console.log(licence.activePeriods[i]);
      licence_doc.activePeriods[i].startAt = new Date(licence_doc.activePeriods[i].startAt * 1000);
      licence_doc.activePeriods[i].endAt = new Date(licence_doc.activePeriods[i].endAt * 1000);
    } */
    

    return res.status(200).json({ ...licence_doc, history: licence_doc.history?.reverse() });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};


module.exports = { getLicenceById, getLicenceByEnterpriseId };