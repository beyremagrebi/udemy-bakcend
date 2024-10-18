// Marquer facture comme payée ou non
const path = require('path');
const fs = require('fs');
const moment = require("moment")
const mongoose = require('mongoose');
const ModelFacture = require('../../models/Facture');
const InscriptionModel = require('../../models/Inscription');
const Facility = require("../../models/Facility")
const InvoicesConfig = require('../../models/InvoicesConfig');
const Enterprise = require('../../models/Enterprise');
const Facture = require('./Facture'); // Ensure this is the correct path to your Facture class


//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
const marquerCommePayer = async (req, res)=>{
    try {
        const id = req.params.id;
        const type = req.query.type === 'inscription' ? 'insc' : 'facture';
        const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');

        const language = 'FR'; // FR or EN

        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
        const enterpriseId = req.user.enterprise || req.user.enterpriseId;
        let dbModel = type === 'insc' ? InscriptionModel : ModelFacture;
         //dbModel
        const factureModel = await dbModel.findById(id);
        const enterprise = await Enterprise.findById(enterpriseId);
        if (!enterprise) throw new Error('Enterprise not found');
        let facilityId = factureModel.facilityId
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
       
        factureModel?.purshes.forEach(purshe=>{
            if(purshe.statusPayment === "unpaid"){
                purshe.statusPayment = "paid";
                purshe.datePayment = moment(Date.now()).format("DD/MM/YYYY");
            }
        })
        const facilityInfo = await Facility.findById(factureModel.facilityId);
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
        const noneTvaTxt = invoicesConfig.general[language === 'FR' ? 'noneTvaFRText' : 'noneTvaENText'];
        // const theme = { ...invoicesConfig.theme };
        const allowedTVAs = invoicesConfig.tva.map(({ value }) => value);
        
        const facture = new Facture({
     
            numeration: factureModel.numeration,
            etat: factureModel.etat,
            status : "Payée",
            purshes: factureModel.purshes,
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
          console.log(req.query.type === 'inscription');
          console.log(req.query.type === "inscription" ? "insc" : "facture");
            console.log("facture",facture)
          await facture.generatePDF(newPdfFilePath, { isInsc: req.query.type === 'inscription', type: req.query.type === "inscription" ? "insc" : "facture" });
         
          await factureModel.deleteOne() ; 
          console.log("facility", facilityId)
         const updatedFacture = await facture.saveInDB(enterpriseId,facilityId, req.user._id, {isInsc: req.query.type === "inscription", type: req.query.type === "inscription" ? "insc" : "facture"});
         if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
         else invoicesConfig.numbering.factureCounter += 1;
      
      
         await invoicesConfig.save();
      
          console.log("result",updatedFacture)
         
          // Send response
        
            res.status(200).json(updatedFacture);
  
    } catch (error) {
        console.log(error)
        res.status(500).send(error)
    }
}

const marquerCommeAnnuler = async (req, res)=>{
    try {
        const id = req.params.id;
        const type = req.query.type === 'inscription' ? 'insc' : 'facture';
        const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');

        const language = 'FR'; // FR or EN

        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ message: "invalid facture id" });
        }
        const enterpriseId = req.user.enterprise || req.user.enterpriseId;
        let dbModel = type === 'insc' ? InscriptionModel : ModelFacture;
         //dbModel
        const factureModel = await dbModel.findById(id);
        const enterprise = await Enterprise.findById(enterpriseId);
        if (!enterprise) throw new Error('Enterprise not found');
        let facilityId = factureModel.facilityId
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
       
        factureModel?.purshes.forEach(purshe=>{
            if(purshe.statusPayment === "paid"){
                purshe.statusPayment = "unpaid";
                purshe.datePayment = moment(Date.now()).format("DD/MM/YYYY");
            }
        })
        const facilityInfo = await Facility.findById(factureModel.facilityId);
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
        const noneTvaTxt = invoicesConfig.general[language === 'FR' ? 'noneTvaFRText' : 'noneTvaENText'];
        // const theme = { ...invoicesConfig.theme };
        const allowedTVAs = invoicesConfig.tva.map(({ value }) => value);
        
        const facture = new Facture({
     
            numeration: factureModel.numeration,
            etat: factureModel.etat,
            status : "A payée",
            purshes: factureModel.purshes,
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
          console.log(req.query.type === 'inscription');
          console.log(req.query.type === "inscription" ? "insc" : "facture");
            console.log("facture",facture)
          await facture.generatePDF(newPdfFilePath, { isInsc: req.query.type === 'inscription', type: req.query.type === "inscription" ? "insc" : "facture" });
         
          await factureModel.deleteOne() ; 
          console.log("facility", facilityId)
         const updatedFacture = await facture.saveInDB(enterpriseId,facilityId, req.user._id, {isInsc: req.query.type === "inscription", type: req.query.type === "inscription" ? "insc" : "facture"});
         if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
         else invoicesConfig.numbering.factureCounter += 1;
      
      
         await invoicesConfig.save();
      
          console.log("result",updatedFacture)
         
          // Send response
        
            res.status(200).json(updatedFacture);
  
    } catch (error) {
        console.log(error)
        res.status(500).send(error)
    }
}

module.exports = {marquerCommePayer, marquerCommeAnnuler};

