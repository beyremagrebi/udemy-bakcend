const path = require('path');
const Facture = require('./Facture.js');
const Enterprise = require('../../models/Enterprise.js');
const InvoicesConfig = require('../../models/InvoicesConfig.js');
const Facility = require('../../models/Facility.js');
//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
const createFacture = async (req, res) => {
  const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');
  // const { transmitter, recipient, introTxt, currency, purshes, showNoneTvaMsg, rib, conditions, paymentDetails, footerTxt, generalDiscount, notes } = req.body;
  const { transmitter, recipient, introTxt, currency, purshes, showNoneTvaMsg, rib, conditions, total, footerTxt, generalDiscount, notes, tds, stampDuty, quantite_type, studentfacture, facilityId } = req.body;
  const language = 'FR'; // FR or EN

  const allPaid = purshes.every(purshe => purshe.statusPayment === "paid");
  const allUnpaid = purshes.every(purshe => purshe.statusPayment === "unpaid");

  let status;
  if (allPaid) {
    status = "Payée";
  } else if (allUnpaid) {
    status = "A payée";
  } else if (!allPaid && !allUnpaid) {
    status = "En cours"
  }

  console.log(status, ": status")


  const enterpriseId = req.user.enterprise || req.user.enterpriseId;
  let numeration;
  try {
    const enterprise = await Enterprise.findById(enterpriseId);
    const facilityInfo = await Facility.findById(facilityId);
    const invoicesConfig = await InvoicesConfig.findById(req.user.role === "super-admin" || req.user.role === "commercial" ? "668d00bd2a377245f9f56646" : enterprise.invoicesConfigId);
    // important: check if the current year is greater than the year of the counters
    const currentYear = new Date().getFullYear();
    if (currentYear > invoicesConfig.numbering.counterYear) {
      // reset the counters if the current year !== (InvoicesConfig -> numbering -> counterYear)
      invoicesConfig.numbering.devisCounter = 0;
      invoicesConfig.numbering.factureCounter = 0;
      invoicesConfig.numbering.bonCommandeCounter = 0;
      invoicesConfig.numbering.inscriptionCounter = 0;
      invoicesConfig.numbering.counterYear = currentYear;
      await invoicesConfig.save();
    }
    let number;
    if (isInscription) number = String(invoicesConfig.numbering.inscriptionCmpStart + invoicesConfig.numbering.inscriptionCounter);
    else number = String(invoicesConfig.numbering.factureCmpStart + invoicesConfig.numbering.factureCounter); // source: database -> InvoicesConfig -> numbering... ( factureCmpStart + factureCounter )
    const leadingZeros = (invoicesConfig.numbering.minCmpDigits - number.length) > 0 ? (invoicesConfig.numbering.minCmpDigits - number.length) : 0;
    numeration = (isInscription ? 'I' : 'F') + String(currentYear).slice(-2) + '0'.repeat(leadingZeros) + number;
    let image;
    ((req.user.role === "super-admin" || req.user.role === "commercial") ?
      image = {
        path: path.join(process.env.UPLOADS_FOLDER, "enterprise-000000000000000000000000", 'images', "proservice_training_company_logo.jpeg"),
        name: "proservice_training_company_logo.jpeg"
      }
      :
      image = {
        path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images', facilityInfo.logoUrl),
        name: facilityInfo.logoUrl
      }
    )
    const noneTvaTxt = invoicesConfig.general[language == 'FR' ? 'noneTvaFRText' : 'noneTvaENText']; // source: database -> InvoicesConfig -> general -> (noneTvaENText || noneTvaFRText)
    const theme = { ...invoicesConfig.theme }; // source: database -> InvoicesConfig -> them
    const allowedTVAs = invoicesConfig.tva.map(({ value }) => value); // source: database -> InvoicesConfig -> tva
    if (req.user.role !== "super-admin" && req.user.role !== "commercial") {
      transmitter.matriculeFiscal = enterprise.serialNumber;
    }


    const facture = new Facture({
      numeration,
      status,
      purshes,
      theme,
      currency,
      createdAt: new Date(),
      transmitter,
      recipient,
      introTxt,
      // imageUrl:image,
      image: image,
      showNoneTvaMsg,
      generalDiscount,
      rib,
      conditions,
      total,
      footerTxt,
      // paymentDetails,
      noneTvaTxt,
      notes,
      allowedTVAs,
      stampDuty,
      tds,
      quantite_type,
      studentfacture,
      facilityId,
      facilityInfo

    });

    if (!showNoneTvaMsg) {
      if (purshes.reduce((sum, { tva }) => sum + tva, 0) === 0) {
        facture.stampDuty = undefined
      }

      if (purshes.reduce((sum, { totalTTC }) => sum + totalTTC, 0) === 0) {
        facture.tds = undefined
      }
    }
    // Log the facture instance before saving
    const filePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ? "000000000000000000000000" : enterpriseId}`, 'invoices', `${numeration}.pdf`);
    await facture.generatePDF(filePath, { isInsc: isInscription, type: req.query.type });
    const result = await facture.saveInDB(enterpriseId, facilityId, req.user._id, { isInsc: isInscription, type: req.query.type });
    console.log(result, ": result")

    if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
    else invoicesConfig.numbering.factureCounter += 1;
    await invoicesConfig.save();
    res.status(200).json(result);
  } catch (error) {
    console.log(error)
    // clean up work
    res.status(500).json({ message: 'Internal server error' });
  }
}
module.exports = createFacture;
