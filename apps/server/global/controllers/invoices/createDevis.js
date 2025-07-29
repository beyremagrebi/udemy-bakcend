const path = require('path');

const Devis = require('./Devis');
const Enterprise = require('../../models/Enterprise');
const InvoicesConfig = require('../../models/InvoicesConfig');
const Facility = require('../../models/Facility');


const createDevis = async (req, res) => {

  const { transmitter, recipient, etat, introTxt, currency, purshes, showNoneTvaMsg, conditions, footerTxt, generalDiscount, coordinates,tds,stampDuty, notes,facilityId } = req.body;
  const language = 'FR'; // FR or EN
  const enterpriseId = req.user.enterprise || req.user.enterpriseId;
  let numeration;
  try {

    const enterprise = await Enterprise.findById(enterpriseId);
    const facilityInfo = await Facility.findById(facilityId);
    const invoicesConfig = await InvoicesConfig.findById(req.user.role === "super-admin" || req.user.role === "commercial" ? "668d00bd2a377245f9f56646"  : enterprise.invoicesConfigId);

    // important check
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


    const number = String(invoicesConfig.numbering.devisCmpStart + invoicesConfig.numbering.devisCounter); // source: database -> InvoicesConfig -> numbering... ( devisCmpStart + devisCounter )
    const leadingZeros = (invoicesConfig.numbering.minCmpDigits - number.length) > 0 ? (invoicesConfig.numbering.minCmpDigits - number.length) : 0;
    numeration = 'D' + String(currentYear).slice(-2) + '0'.repeat(leadingZeros) + number;

    // const image = { 
    //   path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`,'images', enterprise.logoUrl),
    //   name: enterprise.logoUrl 
    // };

    console.log(facilityInfo.logoUrl)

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


    const noneTvaTxt = invoicesConfig.general[language == 'FR' ? 'noneTvaFRText' : 'noneTvaENText']; // source: database -> InvoicesConfig -> general -> (noneTvaENText || noneTvaFRText)

    const theme = { ...invoicesConfig.theme }; // source: database -> InvoicesConfig -> theme

    const showSignBlock = invoicesConfig.devisPreferences.showSignBlock;

    const allowedTVAs = invoicesConfig.tva.map(({ value }) => value); // source: database -> InvoicesConfig -> tva

    const devis = new Devis({
      numeration,
      etat,
      purshes,
      theme,
      currency,
      createdAt: new Date(),
      transmitter,
      recipient,
      introTxt,
      image,
      showNoneTvaMsg,
      generalDiscount,
      conditions,
      footerTxt,
      noneTvaTxt,
      coordinates,
      notes,
      showSignBlock,
      allowedTVAs,
      stampDuty ,
      tds,
      facilityId,
      facilityInfo
    });

    const filePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ?  "000000000000000000000000" : enterpriseId}`, 'invoices', `${numeration}.pdf`);
    await devis.generatePDF(filePath);

    // save the 'devis' to the database
    const result = await devis.saveInDB(enterpriseId,facilityId, req.user._id);

    // increment the counter of 'devis'
    invoicesConfig.numbering.devisCounter += 1;


    await invoicesConfig.save();

    // wait some time until the pdf file is generated and send it... ( maybe 1000 ms ok, you can increase it )
    // setTimeout(async () => {
    //   await devis.sendEmail(devisPdfPath, undefined, 'Devis');
    //   res.status(201).json(result);
    // }, 1000);

    res.status(200).json(result);
  } catch (error) {
    // clean up work
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }

}


module.exports = createDevis;
