const mongoose = require('mongoose');
const Devis = require('../../models/Devis');

const marquerDevisCommeSignee = async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid devis id" });
    }

    const devis = await Devis.findById(id);

    if (!devis) {
      return res.status(400).json({ message: `Il n'y a pas de devis avec l'identifiant donné: ${id}`});
    }

    devis.etat = "Signé"

    const updateDevis = await Devis.findByIdAndUpdate(id, { etat: devis.etat }, { new: true });
    res.status(200).json(updateDevis);
  } catch (error) {
    res.status(500).json({ message: `Internal Server Error 500` });
  }
};


const marquerDevisCommeRefusee = async (req, res) => {
    try {
        const id = req.params.id;
    
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid devis id" });
        }
    
        const devis = await Devis.findById(id);
    
        if (!devis) {
          return res.status(400).json({ message: `Il n'y a pas de devis avec l'identifiant donné: ${id}`});
        }
    
        devis.etat = "Refusé"
    
        const updateDevis = await Devis.findByIdAndUpdate(id, { etat: devis.etat }, { new: true });
        res.status(200).json(updateDevis);
    } catch (error) {
        res.status(500).json({ message: `Internal Server Error 500` });
    }
};

module.exports = { marquerDevisCommeRefusee, marquerDevisCommeSignee };