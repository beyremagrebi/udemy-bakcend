// Marquer facture comme payée ou non
// const path = require('path');
const moment = require("moment")
const mongoose = require('mongoose');
const Facture = require('../../models/Facture');
const Inscription = require('../../models/Inscription');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
const marquerCommePayer = async (req, res)=>{
    try {
        const id = req.params.id;
        const type = req.query.type === 'inscription' ? 'insc' : 'facture';
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
    
        let dbModel = type === 'insc' ? Inscription : Facture;
         //dbModel
        const facture = await dbModel.findById(id);
    
        if (!facture) {
          return res.status(400).json({ message: `there is no document with the given id ${id}`});
        }
        facture?.purshes.forEach(purshe=>{
            if(purshe.statusPayment === "unpaid"){
                purshe.statusPayment = "paid";
                purshe.datePayment = moment(Date.now()).format("DD/MM/YYYY");
            }
        })

        const updatedFacture = await dbModel.findByIdAndUpdate(id, { purshes: facture.purshes, status: "Payée" }, { new: true });
        res.status(200).json(updatedFacture);
  
    } catch (error) {
        res.status(500).send(error)
    }
}

const marquerCommeAnnuler = async (req, res)=>{
    try {
        const id = req.params.id;
        const type = req.query.type === 'inscription' ? 'insc' : 'facture';
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
    
        let dbModel = type === 'insc' ? Inscription : Facture;
         //dbModel
        const facture = await dbModel.findById(id);
    
        if (!facture) {
          return res.status(400).json({ message: `there is no document with the given id ${id}`});
        }

        facture?.purshes.forEach(purshe=>{
            if(purshe.statusPayment === "paid"){
                purshe.statusPayment = "unpaid";
                purshe.datePayment = undefined;
            }
        })

        const updatedFacture = await dbModel.findByIdAndUpdate(id, { purshes: facture.purshes, status: "A payée" }, { new: true });
        res.status(200).json(updatedFacture);
  
    } catch (error) {
        res.status(500).send(error)
    }
}

module.exports = {marquerCommePayer, marquerCommeAnnuler};