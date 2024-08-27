const path = require('path');
const mongoose = require('mongoose');
const DevisModel = require('../../models/Devis');

const getDevisById = async (req, res) => {
  try {
    const id = req.params.id;
    const resType = req.query.resType === 'pdf' ? 'pdf' : 'json';

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid devis id" });
    }

    const devis = await DevisModel.findById(id);

    if (!devis) {
      return res.status(400).json({ message: `Il n'y a pas de devis avec l'identifiant donné: ${id}`});
    }

    if (resType === 'json') {
      return res.status(200).json(devis);
    } else {
      const quotionPdf = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ? "000000000000000000000000" :devis.enterpriseId}`, 'invoices', `${devis.numeration}.pdf`);
      return res.status(200).sendFile(quotionPdf);
    }
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `Internal Server Error 500` });
  }
};


const getDevisByEnterpriseId = async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const devis = await DevisModel.find({ enterpriseId: id });

    return res.status(200).json(devis);

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};
const getDevisByFacilityId = async (req, res) => {
  try {
    const {facility} = req.params;

    if (!mongoose.isValidObjectId(facility)) {
      return res.status(400).json({ message: "invalid FACILITY id" });
    }

    const devis = await DevisModel.find({ facilityId: facility });

    return res.status(200).json(devis);

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};

const getDevisByRecipientEmail = async (req, res) => {
  try {
    const email = req.query.email;

    const devis = await DevisModel.find({ "recipient.email": email });

    return res.status(200).json(devis);

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};

module.exports = { getDevisById, getDevisByEnterpriseId, getDevisByRecipientEmail,getDevisByFacilityId};