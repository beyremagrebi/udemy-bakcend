const path = require('path');

const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
const getFactureById = async (req, res) => {
  try {
    const id = req.params.id;
    const type = req.query.type === 'inscription' ? 'insc' : 'facture';
    const resType = req.query.resType === 'pdf' ? 'pdf' : 'json';
    
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid facture id" });
    }

    let dbModel = type === 'insc' ? Inscription : FactureModel;
     //dbModel
    const facture = await dbModel.findById(id);
    if (!facture) {
      return res.status(400).json({ message: `there is no document with the given id ${id}`});
    }
    
    if (resType === 'json') {
      return res.status(200).json(facture);
    } else {
      // pdf
      const facturePdf = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ?  "000000000000000000000000" : facture.enterpriseId}`, 'invoices', `${facture.numeration}.pdf`);
      return res.status(200).sendFile(facturePdf);
    }
         
  } catch (error) {
    console.log(error.message);
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
const getFacturesByEnterpriseId = async (req, res) => {
  try {
    const id = req.params.id;
    
    const typeSet = new Set(['facture', 'pre-insc', 'insc']);
    const type = req.query.type;

    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `the type should be one of those values ${Array.from(typeSet).join(', ')}`});
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    let factures;
    if (type === 'insc' || type === 'pre-insc') {
      factures = await Inscription.find({ enterpriseId: id, type: type });
    } else {
      factures = await FactureModel.find({ enterpriseId: id });
    }
    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
  }
};

const getFacturesByFacility = async (req, res) => {
  try {
    const { facility } = req.params;
    const { type } = req.query;

    const typeSet = new Set(['facture', 'pre-insc', 'insc']);

    // Validate the type query parameter
    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `The type should be one of these values: ${Array.from(typeSet).join(', ')}` });
    }

    // Validate facility ID
    if (!mongoose.isValidObjectId(facility)) {
      return res.status(400).json({ message: "Invalid facility ID" });
    }

    let factures;

    // Query based on the type
    if (type === 'insc' || type === 'pre-insc') {
      factures = await Inscription.find({ facilityId: facility, type: type });
    } else {
      factures = await FactureModel.find({ facilityId: facility });
    }

    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};
// ------------------------------------------------------------------------------------------------------------------------------GET /api/get-factures-by-recipient-email?type=<facture|insc>&email=exemple@gmail.com
const getFacturesByRecipientEmail = async (req, res) => {
  try {
    const typeSet = new Set(['facture', 'insc']);
    const type = req.query.type;
    const email = req.query.email

    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `the type should be one of those values ${Array.from(typeSet).join(', ')}`});
    }

    let factures;
    if (type === 'insc') {
      factures = await Inscription.find({ "recipient.email": email });
    } else {
      factures = await FactureModel.find({ "recipient.email": email });
    }
    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
  }
};

module.exports = { getFactureById, getFacturesByEnterpriseId, getFacturesByRecipientEmail,getFacturesByFacility };