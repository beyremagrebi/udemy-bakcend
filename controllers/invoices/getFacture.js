const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture');

const getFactureById = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid facture id" });
    }

    const facture = await FactureModel.findById(id);

    if (facture) {
      return res.status(200).json(facture);
    } else {
      return res.status(400).json({ message: `there is no 'facture' with the given id ${id}`});
    }
  } catch (error) {
    console.log(error.message);
  }
};


const getFacturesByEnterpriseId = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const factures = await FactureModel.find({ enterpriseId: id });
    console.log(factures);

    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
  }
};

module.exports = { getFactureById, getFacturesByEnterpriseId };