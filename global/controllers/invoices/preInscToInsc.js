// const mongoose = require('mongoose');
// const path = require('path');
// const Inscription = require('../../models/Inscription');
// const Facture = require('./Facture.js');
// const InvoicesConfig = require('../../models/InvoicesConfig');
// const Enterprise = require('../../models/Enterprise');

// const { createChangePasswordLink } = require('../../controllers/user/userHelper');
// const { deleteFiles } = require('../../../utils/fileUtils');


// const preInscToInsc = async (req, res, next) => {
//   const id = req.params.id;
//   try {
//     if (!mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ message: "invalid pre-inscription id" });
//     }

//     const preInscFact = await Inscription.findById(id);

//     // guard (check if the type is pre-insc)
//     if (!preInscFact || preInscFact.type !== 'pre-insc') {
//       return res.status(500).json({ message: 'there is no pre-inscription invoice with the given id' });
//     }

//     // send the invitation email to the student... 
//     // await createChangePasswordLink(preInscFact.recipient.id); ------------------------- uncomment me...

//     preInscFact.type = 'insc'; // change the document type (pre-insc -to-> insc)
//     preInscFact.etat = undefined
//     await preInscFact.save();

//     // delete the old pdf of the pre-inscription and generate a new one for the newlly added inscription
//     const {
//       numeration,
//       etat,
//       purshes,
//       currency,
//       transmitter,
//       recipient,
//       introTxt,
//       imageUrl,
//       showNoneTvaMsg,
//       generalDiscount,
//       rib,
//       conditions,
//       footerTxt,
//       paymentDetails,
//       noneTvaTxt,
//       notes,
//       enterpriseId
//     } = preInscFact;

//     // fetch the theme
//     const enterprise = await Enterprise.findById(enterpriseId);
//     const invoicesConfig = await InvoicesConfig.findById(enterprise.invoicesConfigId);
//     const theme = { ...invoicesConfig.theme };

//     const newInscription = new Facture({
//       numeration,
//       etat,
//       purshes,
//       theme,
//       currency,
//       createdAt: new Date(),
//       transmitter,
//       recipient,
//       introTxt,
//       image: { path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images', enterprise.logoUrl), name: enterprise.logoUrl },
//       showNoneTvaMsg,
//       generalDiscount,
//       rib,
//       conditions,
//       footerTxt,
//       paymentDetails: paymentDetails.map(({ type, status, amount, date, transactionNumber, percentage, startDate, endDate }) => {
//         return {
//           amount: Number(amount),
//           date: new Date(date).toISOString()?.split('T')[0],
//           transactionNumber: String(transactionNumber),
//           type: String(type),
//           percentage: Number(percentage),
//           startDate: new Date(startDate).toISOString()?.split('T')[0],
//           endDate: new Date(endDate).toISOString()?.split('T')[0]
//         }
//       }),
//       noneTvaTxt,
//       notes
//     });

//     // delete the old preinscription PDF
//     const pdfFilePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'invoices', `${numeration}.pdf`);
//     deleteFiles([pdfFilePath]);

//     // generate the new inscription PDF
//     await newInscription.generatePDF(pdfFilePath, {isInsc: true, type: 'insc'});

//     return res.status(200).json({ message: 'pre-inscription to inscription successfully...' });

//   } catch (error) {
//     console.trace(error);
//     res.status().json({ message: error.message });
//   }
// }

// module.exports = { preInscToInsc };
