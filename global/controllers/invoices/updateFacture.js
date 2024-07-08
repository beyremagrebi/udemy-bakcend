const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture'); // Ensure correct path
const Facture = require('./Facture'); // Ensure this is the correct path to your Facture class
const InvoicesConfig = require('../../models/InvoicesConfig');
const Enterprise = require('../../models/Enterprise');

const updateFacture = async (req, res) => {
  console.log(req.body) ;
  const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');
  const { transmitter, recipient, etat, introTxt, currency, purshes, showNoneTvaMsg, rib, conditions, total, footerTxt, generalDiscount, notes } = req.body;
  const language = 'FR'; // FR or EN
  const enterpriseId = req.user.enterprise || req.user.enterpriseId;
  let numeration;

  try {
    const { id } = req.params;

    // Fetch enterprise and invoice config
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) throw new Error('Enterprise not found');

    const invoicesConfig = await InvoicesConfig.findById(enterprise.invoicesConfigId);
    if (!invoicesConfig) throw new Error('InvoicesConfig not found');

    // Reset counters if the current year has changed
    const currentYear = new Date().getFullYear();
    if (currentYear > invoicesConfig.numbering.counterYear) {
      invoicesConfig.numbering.devisCounter = 0;
      invoicesConfig.numbering.factureCounter = 0;
      invoicesConfig.numbering.bonCommandeCounter = 0;
      invoicesConfig.numbering.inscriptionCounter = 0;
      invoicesConfig.numbering.counterYear = currentYear;
      await invoicesConfig.save();
    }
    const factureModel = await FactureModel.findById(id);
    if (!factureModel) {
      return res.status(404).json({ message: 'Facture not found' });
    }


    // Generate new numeration
    // let number;
    // if (isInscription) {
    //   number = String(invoicesConfig.numbering.inscriptionCmpStart + invoicesConfig.numbering.inscriptionCounter);
    // } else {
    //   number = String(invoicesConfig.numbering.factureCmpStart + invoicesConfig.numbering.factureCounter);
    // }
    
    // const leadingZeros = Math.max(0, invoicesConfig.numbering.minCmpDigits - number.length);
    // numeration = (isInscription ? 'I' : 'F') + String(currentYear).slice(-2) + '0'.repeat(leadingZeros) + number;

    // Handle image path and name
    const image = {
      path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images', enterprise.logoUrl),
      name: enterprise.logoUrl
    };
    
    // Handle noneTvaTxt
    const noneTvaTxt = invoicesConfig.general[language === 'FR' ? 'noneTvaFRText' : 'noneTvaENText'];
    const theme = { ...invoicesConfig.theme };
    const allowedTVAs = invoicesConfig.tva.map(({ value }) => value);

    // Create a new Facture instance
    const facture = new Facture({
      numeration:factureModel.numeration , 
      etat:factureModel.etat , 
      purshes:req.body.purshes , 
      theme:theme,
      currency:factureModel.currency,
      createdAt: factureModel.createdAt,
      transmitter:factureModel.transmitter,
      recipient:factureModel.recipient,
      introTxt:factureModel.introTxt,
      image:image,
      showNoneTvaMsg:factureModel.showNoneTvaMsg,
      generalDiscount:factureModel.generalDiscount,
      rib:factureModel.rib,
      conditions:factureModel.conditions,
      total:factureModel.total,
      footerTxt:factureModel.footerTxt,
      noneTvaTxt:noneTvaTxt,
      notes:factureModel.notes,
      allowedTVAs:allowedTVAs,
    });


    // If updating an inscription, remove 'etat'
    if (req.query.type === "insc") {
      facture.etat = undefined;
    }

    // Validate facture ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid facture id' });
    }

    // Find and update the existing facture
  
    // Delete existing PDF file
    const pdfFilePath = path.join(
      process.env.UPLOADS_FOLDER,
      `enterprise-${factureModel.enterpriseId}`,
      'invoices',
      `${factureModel.numeration}.pdf`
    );
    console.log("pdffilepath before delete ",pdfFilePath)
    if (fs.existsSync(pdfFilePath)) {
      fs.unlinkSync(pdfFilePath);
    }
     

    // Generate new PDF
    const newPdfFilePath = path.join(
      process.env.UPLOADS_FOLDER,
      `enterprise-${factureModel.enterpriseId}`,
      'invoices',
      `${factureModel.numeration}.pdf`
    );
    console.log("new pdf file path ,",newPdfFilePath) ;
    await facture.generatePDF(newPdfFilePath, { isInsc: req.query.type === 'insc', type: req.query.type });
   await factureModel.deleteOne() ;  

   const result = await facture.saveInDB(enterpriseId, req.user._id, {isInsc: isInscription, type: req.query.type});
   if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
   else invoicesConfig.numbering.factureCounter += 1;


   await invoicesConfig.save();


   
    // Send response
  
      res.status(200).json(result);
    
  } catch (error) {
    console.error('Error updating facture:', error);
    res.status(500).json({ message: 'An error occurred while updating the facture' });
  }
};

module.exports = updateFacture;
