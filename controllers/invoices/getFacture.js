const path = require('path');

const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');

const getFactureById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const type = req.query.type === 'inscription' ? 'insc' : 'facture';
    const resType = req.query.resType === 'pdf' ? 'pdf' : 'json';

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid facture id" });
    }

    let dbModel = type === 'insc' ? Inscription : FactureModel;

    const facture = await dbModel.findById(id);

    if (!facture) {
      return res.status(400).json({ message: `there is no document with the given id ${id}`});
    }

    
    if (resType === 'json') {
      return res.status(200).json(facture);
    } else {
      // pdf
      const facturePdf = path.resolve('files', `enterprise-${facture.enterpriseId}`, 'invoices', `${facture.numeration}.pdf`);
      return res.status(200).sendFile(facturePdf);
    }

  } catch (error) {
    console.log(error.message);
  }
};


const getFacturesByEnterpriseId = async (req, res, next) => {
  try {
    const id = req.params.id;
    const type = req.query.type === 'inscription' ? 'insc' : 'facture';

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    let dbModel = type === 'insc' ? Inscription : FactureModel;

    const factures = await dbModel.find({ enterpriseId: id });

    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
  }
};

module.exports = { getFactureById, getFacturesByEnterpriseId };