const path = require('path');

const Facture = require('./Facture.js');
const Enterprise = require('../../models/Enterprise');
const InvoicesConfig = require('../../models/InvoicesConfig');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
const createFacture = async (req, res, next) => {

  const isInscription = (req.query.type === 'insc') || (req.query.type === 'pre-insc');
  const { transmitter, recipient, introTxt, currency, purshes, showNoneTvaMsg, rib, conditions, paymentDetails, footerTxt, generalDiscount, notes } = req.body;
  const language = 'FR'; // FR or EN
  const enterpriseId = req.user.enterprise || req.user.enterpriseId;
  let numeration;
  try {
    
    const enterprise = await Enterprise.findById(enterpriseId);
    const invoicesConfig = await InvoicesConfig.findById(enterprise.invoicesConfigId);

    // important: check if the current year is greater than the year of the counters
    const currentYear = new Date().getFullYear();
    if ( currentYear > invoicesConfig.numbering.counterYear ) {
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
    
    const image = { path: path.resolve('files', `enterprise-${enterpriseId}`, 'images', enterprise.logoUrl), name: enterprise.logoUrl };

    const noneTvaTxt = invoicesConfig.general[language == 'FR' ? 'noneTvaFRText' : 'noneTvaENText']; // source: database -> InvoicesConfig -> general -> (noneTvaENText || noneTvaFRText)
    
    const theme = { ...invoicesConfig.theme }; // source: database -> InvoicesConfig -> theme

    const allowedTVAs = invoicesConfig.tva.map(({value}) => value);; // source: database -> InvoicesConfig -> tva

    const facture = new Facture({
      numeration,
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
      rib,
      conditions,
      footerTxt,
      paymentDetails,
      noneTvaTxt,
      notes,
      allowedTVAs
    });

    const filePath = path.resolve('files', `enterprise-${enterpriseId}`, 'invoices', `${numeration}.pdf`);
    const facturePdfPath = await facture.generatePDF(filePath, {isInsc: isInscription, type: req.query.type});

    // save the facture to the database
    const result = await facture.saveInDB(enterpriseId, req.user._id, {isInsc: isInscription, type: req.query.type});

    if (isInscription) invoicesConfig.numbering.inscriptionCounter += 1;
    else invoicesConfig.numbering.factureCounter += 1;


    await invoicesConfig.save();

    // wait some time until the pdf file is generated and send it... ( maybe 1000 ms ok, you can increase it )
    setTimeout(async () => {
      await facture.sendEmail(facturePdfPath, undefined, (isInscription ? "Facture d'inscription" : 'Facture'));
      res.status(201).json(result);
    }, 1000);
    

  } catch (error) {
    // clean up work
    console.trace(error.message);
    res.status(500).json({ message: 'Internal server error' });
  }

}


module.exports = createFacture;