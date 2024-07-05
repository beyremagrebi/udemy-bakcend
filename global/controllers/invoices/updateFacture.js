const path = require('path');
const fs = require('fs');
const Facture = require('../../models/Facture');
const Inscription = require("../../models/Inscription")
const Enterprise = require('../../models/Enterprise');
const InvoicesConfig = require('../../models/InvoicesConfig');
const mongoose = require("mongoose");

// const updateFacture = async (req, res) => {
//   try {
//     const { factureId } = req.params;
//     const {
//       transmitter,
//       recipient,
//       introTxt,
//       currency,
//       purshes,
//       showNoneTvaMsg,
//       rib,
//       conditions,
//       footerTxt,
//       generalDiscount,
//       notes,
//     } = req.body;

//     // Validate facture existence
//     const facture = await Facture.findById(factureId);
//     if (!facture) {
//       return res.status(404).json({ message: 'Facture not found' });
//     }

//     // Update facture fields
//     facture.transmitter = transmitter || facture.transmitter;
//     facture.recipient = recipient || facture.recipient;
//     facture.introTxt = introTxt || facture.introTxt;
//     facture.currency = currency || facture.currency;
//     facture.purshes = purshes || facture.purshes;
//     facture.showNoneTvaMsg = showNoneTvaMsg !== undefined ? showNoneTvaMsg : facture.showNoneTvaMsg;
//     facture.rib = rib || facture.rib;
//     facture.conditions = conditions || facture.conditions;
//     facture.footerTxt = footerTxt || facture.footerTxt;
//     facture.generalDiscount = generalDiscount !== undefined ? generalDiscount : facture.generalDiscount;
//     facture.notes = notes || facture.notes;

//     // Save updated facture
//     await facture.save();

//     // Optional: Regenerate the PDF if needed
//     if (req.body.regeneratePDF) {
//       const enterprise = await Enterprise.findById(facture.enterpriseId);
//       if (!enterprise) {
//         return res.status(404).json({ message: 'Enterprise not found' });
//       }

//       const pdfPath = path.join('public', 'invoices', `${facture.numeration}.pdf`);
//       const facturePDF = new Facture({
//         numeration: facture.numeration,
//         createdAt: facture.createdAt,
//         image: {
//           path: path.join('public', 'static', 'logos', enterprise.logo),
//           name: enterprise.logo,
//         },
//         transmitter: facture.transmitter,
//         recipient: facture.recipient,
//         introTxt: facture.introTxt,
//         currency: facture.currency,
//         purshes: facture.purshes,
//         conditions: facture.conditions,
//         rib: facture.rib,
//         footerTxt: facture.footerTxt,
//         theme: {
//           color: '#000000', // Default color, customize as needed
//           font: 'Lato', // Default font, customize as needed
//         },
//         showNoneTvaMsg: facture.showNoneTvaMsg,
//         generalDiscount: facture.generalDiscount,
//         noneTvaTxt: facture.noneTvaTxt,
//         notes: facture.notes,
//       });

//       await facturePDF.generatePDF(pdfPath, {
//         isInsc: false,
//         type: 'facture',
//       });
//       const result = await facture.saveInDB(enterpriseId, req.user._id, {isInsc: isInscription, type: req.query.type});

//       res.status(200).json({ message: 'Facture updated and PDF regenerated', result });
//     } else {
//       res.status(200).json({ message: 'Facture updated',result });
//     }
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'An error occurred while updating the facture' });
//   }
// };

const updateFacture = async (req, res) =>{
  try {
    const { id } = req.params;
    const type = req.query.type === 'inscription' ? 'insc' : 'facture';
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid facture id" });
    }
    const {purshes} = req.body;

    let dbModel = type === 'insc' ? Inscription : Facture;
    const facture = await dbModel.findById(id);


    // Validate facture existence
    if (!facture) {
      return res.status(404).json({ message: 'Facture not found' });
    }

    // Update facture purchase field
    facture.purshes = purshes;

    // Save updated facture
    const updateFacture = await dbModel.findByIdAndUpdate(id, {purshes : facture.purshes}, {new :true})
    if(!updateFacture){
      return res.status(404).json({ message: 'Facture not updated' });
    }

    res.status(200).send(updateFacture);
  } catch (error) {
    res.status(500).json({ message: 'An error occurred while updating the facture' });
  }
}

module.exports = updateFacture;
