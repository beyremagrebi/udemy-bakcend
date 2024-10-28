const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture'); // Ensure correct path
const InscriptionModel = require('../../models/Inscription'); // Ensure correct path
const Facture = require('./Facture'); // Ensure this is the correct path to your Facture class
const InvoicesConfig = require('../../models/InvoicesConfig');
const Enterprise = require('../../models/Enterprise');
const Facility = require ('../../models/Facility')

const updateFacture = async (req, res) => {
  console.log(req.body) ;
  const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');
  const language = 'FR'; // FR or EN



  const enterpriseId = req.user.enterprise || req.user.enterpriseId;
  // const facilityId = req.user.facilityId
  console.log("req?user",req.user)

  console.log(req.query.type, ": req.query.type")

  try {
    const { id } = req.params;

    const ModelInvoice = req.query.type === "inscription" ? InscriptionModel : FactureModel
  
    
    console.log(ModelInvoice, ": ModelInvoice")
    // Fetch enterprise and invoice config
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) throw new Error('Enterprise not found');

    const invoicesConfig = await InvoicesConfig.findById(req.user.role === "super-admin" || req.user.role === "commercial" ? "668d00bd2a377245f9f56646"  : enterprise.invoicesConfigId);    if (!invoicesConfig) throw new Error('InvoicesConfig not found');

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
    const push = req.body.purshes ;
    const factureModel = await ModelInvoice.findById(id);
    let facilityId = factureModel.facilityId
    const facilityInfo = await Facility.findById(factureModel.facilityId);
    console.log("facilityId",facilityId)
    console.log(facilityInfo,"facilityInfo")
    const allPaid = push.every(purshe => purshe.statusPayment === "paid");
    const allUnpaid = push.every(purshe => purshe.statusPayment === "unpaid");
  
    let statuss;
    if(allPaid){
      statuss = "Payée";
    }else if(allUnpaid){
      statuss = "A payée";
    }else if(!allPaid && !allUnpaid){
      statuss = "En cours"
    }
  
    
    console.log("factureModel",factureModel)
    if (!factureModel) {
      return res.status(404).json({ message: 'Facture not found' });
    }

    let image;
    (req.user.role === "super-admin" || req.user.role === "commercial") ?
      image = {
        path: path.join(process.env.UPLOADS_FOLDER, "enterprise-000000000000000000000000", 'images', "proservice_training_company_logo.jpeg"),
        name: "proservice_training_company_logo.jpeg"
      }
    :
    image = {
      path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images', facilityInfo.logoUrl),
      name: facilityInfo.logoUrl
    }
    
    
    // Handle noneTvaTxt
    const noneTvaTxt = invoicesConfig.general[language === 'FR' ? 'noneTvaFRText' : 'noneTvaENText'];
    // const theme = { ...invoicesConfig.theme };
    const allowedTVAs = invoicesConfig.tva.map(({ value }) => value);
        
    // Create a new Facture instance
    const facture = new Facture({
     
      numeration: factureModel.numeration,
      etat: factureModel.etat,
      status : statuss,
      purshes: req.body.purshes,
      theme: factureModel.theme,
      currency: factureModel.currency,
      createdAt: factureModel.createdAt,
      transmitter: factureModel.transmitter,
      recipient: factureModel.recipient,
      introTxt: factureModel.introTxt,
      image: image,
      showNoneTvaMsg: factureModel.showNoneTvaMsg,
      generalDiscount: factureModel.generalDiscount,
      rib: factureModel.rib,
      conditions: factureModel.conditions,
      total: factureModel.total,
      footerTxt: factureModel.footerTxt,
      noneTvaTxt: noneTvaTxt,
      notes: factureModel.notes,
      allowedTVAs: allowedTVAs,
      tds: factureModel.tds,
      stampDuty: factureModel.stampDuty,
      studentfacture:factureModel?.studentfacture,
      quantite_type: factureModel.quantite_type,
      facilityId : factureModel.facilityId
    });
   
    
    // Ensure the generatePDF method exists
    // if (typeof facture.generatePDF !== 'function') {
    //   throw new Error('generatePDF method is not defined on Facture instance');
    // }

    // Validate facture ID
    console.log("newfacture",facture)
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
   
    await facture.generatePDF(newPdfFilePath, { isInsc: req.query.type === 'inscription', type: req.query.type === "inscription" ? "insc" : "facture" });
    await factureModel.deleteOne() ; 
    console.log("facility", facilityId)
   const result = await facture.saveInDB(enterpriseId,facilityId, req.user._id, {isInsc: req.query.type === "inscription", type: req.query.type === "inscription" ? "insc" : "facture"});
   if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
   else invoicesConfig.numbering.factureCounter += 1;


   await invoicesConfig.save();


   
    // Send response
  
      res.status(200).json(result);
    
  } catch (error) {
    console.error('Error updating facture:', error);
    console.log(error)
    res.status(500).json({ message: 'An error occurred while updating the facture' });
  }
};

module.exports = updateFacture;
