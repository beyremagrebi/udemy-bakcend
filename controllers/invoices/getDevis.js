const mongoose = require('mongoose');
const DevisModel = require('../../models/Devis');

const getDevisById = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid devis id" });
    }

    const devis = await DevisModel.findById(id);

    if (devis) {
      return res.status(200).json(devis);
    } else {
      return res.status(400).json({ message: `there is no 'devis' with the given id ${id}`});
    }
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};


const getDevisByEnterpriseId = async (req, res, next) => {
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

module.exports = { getDevisById, getDevisByEnterpriseId };