// Marquer pré inscription comme signé ou refusé
const mongoose = require('mongoose');
const Inscription = require('../../models/Inscription');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
const marquerPreInscriptionCommeSignee = async (req, res)=>{
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
    
        const preInscription = await Inscription.findById(id);
    
        if (!preInscription) {
          return res.status(400).json({ message: `there is no document with the given id ${id}`});
        }
        preInscription.etat = "Signé"

        const updatePreInscription = await Inscription.findByIdAndUpdate(id, { etat: preInscription.etat }, { new: true });
        res.status(200).json(updatePreInscription);
  
    } catch (error) {
        res.status(500).send(error)
    }
}

const marquerPreInscriptionCommeRefusee = async (req, res)=>{
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
    
        const preInscription = await Inscription.findById(id);
    
        if (!preInscription) {
          return res.status(400).json({ message: `there is no document with the given id ${id}`});
        }
        preInscription.etat = "Refusé"

        const updatePreInscription = await Inscription.findByIdAndUpdate(id, { etat: preInscription.etat }, { new: true });
        res.status(200).json(updatePreInscription);
  
    } catch (error) {
        res.status(500).send(error)
    }
}

module.exports = {marquerPreInscriptionCommeSignee, marquerPreInscriptionCommeRefusee};