const mongoose = require('mongoose');
const InvoicesConfig = require('../../models/InvoicesConfig');


const updateInvoicesConfig = async (req, res) => {
  
  try {
    const id = req.params.invoicesConfigId;
    
    // guard 00 - invalid mongodb id
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid invoices config id" });
    }

    const invoicesConfig = await InvoicesConfig.findById(id);

    // guard 01 - unfounded invoices config
    if (!invoicesConfig) {
      return res.status(400).json({ message: 'there is no invoices config with this id'});
    }

    // guard - invalid body request
    const configSet = new Set(
      [
        'general.country',
        'general.devis',
        'general.tva',
        // 'general.articleType',
        'general.tvaApplication',
        'general.noneTvaENText',
        'general.noneTvaFRText',
        'general.paymentTerm',
        'general.paymentMethod',
        'general.lateInterest',
        'tva',
        'stampDuty',
        'tds',
        'paymentTerms',
        'paymentMethods',
        'lateInterests',
        'articleTypes',
        'bankAccounts',
        'numbering.minCmpDigits',
        'numbering.devisCmpStart',
        'numbering.factureCmpStart',
        'numbering.bonCommandeCmpStart',
        'numbering.inscriptionCmpStart',
        'devisPreferences.showMyName',
        'devisPreferences.showSignBlock',
        'devisPreferences.introTxtEN',
        'devisPreferences.closingTxtEN',
        'devisPreferences.footerEN',
        'devisPreferences.introTxtFR',
        'devisPreferences.closingTxtFR',
        'devisPreferences.footerFR',
        'devisPreferences.saleTermsEN',
        'devisPreferences.saleTermsFR',
        'facturePreferences.showMyName',
        'facturePreferences.introTxtEN',
        'facturePreferences.closingTxtEN',
        'facturePreferences.footerEN',
        'facturePreferences.introTxtFR',
        'facturePreferences.closingTxtFR',
        'facturePreferences.footerFR',
        'bonCommandePreferences.showMyName',
        'bonCommandePreferences.introTxtEN',
        'bonCommandePreferences.closingTxtEN',
        'bonCommandePreferences.footerEN',
        'bonCommandePreferences.introTxtFR',
        'bonCommandePreferences.closingTxtFR',
        'bonCommandePreferences.footerFR',
        'inscriptionPreferences.showMyName',
        'inscriptionPreferences.introTxtEN',
        'inscriptionPreferences.closingTxtEN',
        'inscriptionPreferences.footerEN',
        'inscriptionPreferences.introTxtFR',
        'inscriptionPreferences.closingTxtFR',
        'inscriptionPreferences.footerFR',
      ]
    );

    // for (const key in req.body) {
    //   if (!configSet.has(key)) {
    //     return res.status(400).json({
    //       message: `invalid request body key ${key}`
    //     })
    //   }
    // }
    
    const general = {
      country: req.body['general.country'],
      devis: req.body['general.devis'],
      tva: req.body['general.tva'], // TODO - NEEDS GUARD - default tva name should be chosen from one of tva array field values
      // articleType: req.body['general.articleType'], // NEEDS GUARD - default article type , it should be chosen from one of articleTypes array field values
      tvaApplication: req.body['general.tvaApplication'],
      noneTvaENText : req.body['general.noneTvaENText'],
      noneTvaFRText : req.body['general.noneTvaFRText'],
      paymentTerm : req.body['general.paymentTerm'], // NEEDS GUARD - condition de règlement in french, it should be chosen from one of paymentTerms array field values
      modalityPayment:req.body['general.modalityPayment'],
      paymentMethod: req.body['general.paymentMethod'], // NEEDS GUARD - mode de règlement in french, it should be chosen from one of paymentMethods array field values
      lateInterest : (
        typeof req.body['general.lateInterest'] === "object"
        && req.body['general.lateInterest'] !== null
        && req.body['general.lateInterest']['description'] !== undefined
        && req.body['general.lateInterest']['value'] !== undefined
        && typeof req.body['general.lateInterest']['description'] === 'string'
        && typeof req.body['general.lateInterest']['value'] === 'number'
      )
      ?
      (
        {
          description: req.body['general.lateInterest']['description'],
          value: req.body['general.lateInterest']['value']
        }
      )
      :
      undefined
    };

    // guard - invalid default tva
    if (general.tva && typeof general.tva !== 'string') return res.status(400).json({ message: 'general.tva should be a string '});
    if (general.tva !== undefined && general.tva !== null && invoicesConfig.tva.find((tva) => (tva.name === general.tva)) === undefined) {
      return res.status(400).json({
        message: `invalid default tva name : '${general.tva}' - default tva should be a name from one of this elements: [${invoicesConfig.tva.map(tva => `{ name: ${tva.name}, value: ${tva.value} }`).join(', ')}]`
      });
    }

    // // guard 02 - invalid default article type
    // if (general.articleType !== undefined && invoicesConfig.articleTypes.find(article => (article ===  general.articleType)) === undefined) {
    //   return res.status(400).json({
    //     message: `invalid article type: '${general.articleType}' - article type value should be chosen from one of this predefined values ${invoicesConfig.articleTypes.join(', ')}`
    //   });
    // }

    // guard 02 - invalid default modality paymnet
    if (general.modalityPayment !== undefined && invoicesConfig.modalityPayments.find(modalityPayment => (modalityPayment ===  general.modalityPayment)) === undefined) {
      return res.status(400).json({
        message: `invalid modaility payment: '${general.modalityPayment}' - modality payment value should be chosen from one of this predefined values ${invoicesConfig.modalityPayments.join(', ')}`
      });
    }


    // guard 03 - invalid default payment term
    if (general.paymentTerm !== undefined && invoicesConfig.paymentTerms.find(paymentTerm => (paymentTerm ===  general.paymentTerm)) === undefined) {
      return res.status(400).json({
        message: `invalid payment term: '${general.paymentTerm}' - article type value should be chosen from one of this predefined values: ${invoicesConfig.paymentTerms.join(', ')}`
      });
    }

    // guard 04 - invalid default payment method
    if (general.paymentMethod !== undefined && invoicesConfig.paymentMethods.find(paymentMethod => (paymentMethod ===  general.paymentMethod)) === undefined) {
      return res.status(400).json({
        message: `invalid payment term: '${general.paymentMethod}' - article type value should be chosen from one of this predefined values: ${invoicesConfig.paymentMethods.join(', ')}`
      });
    }

    // we should update only the sent values
    for (const key in general) {
      if (general[key] !== undefined) {
        invoicesConfig.general[key] = general[key];
      }
    }

    const tva = req.body['tva'];
    if (tva !== undefined) {
      // guard 05 - invalid tva format - TODO : if we delete a tva that is chosen as a default value we need to reset the default tva to non tva 
      if (!Array.isArray(tva)) {
        return res.status(400).json({message: `tva should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
      }
      const tvaNameSet = new Set();
      let defaultTvaDeleted = true; // true until we found one of the tva items name === invoicesConfig.general.tva
      for (const item of tva) {
        if (typeof item !== 'object' || item.name === undefined || typeof item.name !== 'string' || item.value === undefined || typeof item.value !== 'number') {
          return res.status(400).json({message: `tva should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
        } else if (tvaNameSet.has(item.name.trim().toLowerCase())) {
          return res.status(400).json({ message: `we found duplicate tva names : ${item.name} tva names should be unique`});
        }
        tvaNameSet.add(item.name.trim().toLowerCase());
        if (item.name === invoicesConfig.general.tva) defaultTvaDeleted = false;
      }
      invoicesConfig.tva = tva.map(({name, value}) => ({name: name.trim(), value}));
      if (defaultTvaDeleted) {
        invoicesConfig.general.tva = null;
      }
    }
    
    const stampDuty = req.body['stampDuty'];
    if (stampDuty !== undefined) {
      // guard 06 - invalid stampDuty format
      if (!Array.isArray(stampDuty)) {
        return res.status(400).json({message: `stampDuty should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
      }
      for (const item of stampDuty) {
       if (typeof item !== 'object' || item.name === undefined || typeof item.name !== 'string' || item.value === undefined || typeof item.value !== 'number') {
        return res.status(400).json({message: `stampDuty should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
       }
      }

      invoicesConfig.stampDuty = stampDuty;
    }

    const tds = req.body['tds'];
    if (tds !== undefined) {
      // guard 07 - invalid tds format
      if (!Array.isArray(tds)) {
        return res.status(400).json({message: `tds should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
      }
      for (const item of tds) {
       if (typeof item !== 'object' || item.name === undefined || typeof item.name !== 'string' || item.value === undefined || typeof item.value !== 'number') {
        return res.status(400).json({message: `tds should be an array that must respect this format [{ name: <name>, value: <value> }, { name: <name>, value: <value> }]`});
       }
      }
      invoicesConfig.tds = tds;
    }

    const paymentTerms = req.body['paymentTerms'];
    if (paymentTerms !== undefined) {
      // guard 08 - invalid payment terms
      if (!Array.isArray(paymentTerms)) return res.status(400).json({ message: `paymentTerms should be an array of strings` });
      for (const item of paymentTerms) {
        if (typeof item !== 'string') return res.status(400).json({ message: `paymentTerms should be an array of strings` });
      }
      invoicesConfig.paymentTerms = paymentTerms;
    }
    
    
    const paymentMethods = req.body['paymentMethods'];
    if (paymentMethods !== undefined) {
      // guard 09 - invalid payment methods
      if (!Array.isArray(paymentMethods)) return res.status(400).json({ message: `paymentMethods should be an array of strings` });
      for (const item of paymentMethods) {
        if (typeof item !== 'string') return res.status(400).json({ message: `paymentMethods should be an array of strings` });
      }
      invoicesConfig.paymentMethods = paymentMethods;
    }

    const lateInterests = req.body['lateInterests'];
    if (lateInterests !== undefined) {
      // guard 10 - invalid lateInterests
      if (!Array.isArray(lateInterests)) {
        return res.status(400).json({message: `lateInterests should be an array that must respect this format [{ description: <string>, value: <number> }, { description: <string>, value: <number> }]`});
      }
      for (const item of lateInterests) {
       if (typeof item !== 'object' || item.description === undefined || typeof item.description !== 'string' || item.value === undefined || typeof item.value !== 'number') {
        return res.status(400).json({message: `lateInterests should be an array that must respect this format [{ description: <string>, value: <number> }, { description: <string>, value: <number> }]`});
       }
      }
      invoicesConfig.lateInterests = lateInterests;
    }

    
    const articleTypes = req.body['articleTypes'];
    if (articleTypes !== undefined) {
      // guard 11 - invalid article types
      if (!Array.isArray(articleTypes)) return res.status(400).json({ message: `articleTypes should be an array of strings` });
      for (const item of articleTypes) {
        if (typeof item !== 'string') return res.status(400).json({ message: `articleTypes should be an array of strings` });
      }
      invoicesConfig.articleTypes = articleTypes;
    }


    const bankAccounts = req.body['bankAccounts'];
    if (bankAccounts !== undefined) {
      if (!Array.isArray(bankAccounts)) return res.status(400).json({ message: `bankAccounts should be an array of objects { iban: <string>, bic: <string>, titulaire: <string>, label: <string> }` });
      for (const {iban, bic, titulaire, label } of bankAccounts) {
        if (iban === undefined || typeof iban !== 'string' || bic === undefined || typeof bic !== 'string' || titulaire === undefined || typeof titulaire !== 'string' || label === undefined || typeof label !== 'string' ) {
          return res.status(400).json({ message: `bankAccounts should be an array of objects { iban: <string>, bic: <string>, titulaire: <string>, label: <string> }` });
        }
      }
      invoicesConfig.bankAccounts = bankAccounts;
    }

    const numbering = {
      minCmpDigits: req.body['numbering.minCmpDigits'],
      devisCmpStart: req.body['numbering.devisCmpStart'],
      factureCmpStart: req.body['numbering.factureCmpStart'],
      bonCommandeCmpStart: req.body['numbering.bonCommandeCmpStart'],
      inscriptionCmpStart: req.body['numbering.inscriptionCmpStart']
    };

    // guard 12 - modification of counting start value is allowed only if the the invoice counter is 0
    if (
      ( numbering.devisCmpStart !== undefined && invoicesConfig.numbering.devisCounter > 0 )
      || ( numbering.factureCmpStart !== undefined && invoicesConfig.numbering.factureCounter > 0 )
      || ( numbering.bonCommandeCmpStart !== undefined && invoicesConfig.numbering.bonCommandeCounter > 0 )
      || ( numbering.inscriptionCmpStart !== undefined && invoicesConfig.numbering.inscriptionCounter > 0 )
    ) {
      // if the user try to modifiy one of the invoices start counting value and he has produced already at least one of that invoice we should not allow that
      let message = ( numbering.devisCmpStart !== undefined && invoicesConfig.numbering.devisCounter > 0 ) ? `- you can't modify the (devis) counter start after producing ${invoicesConfig.numbering.devisCounter} (devis) this year ${invoicesConfig.numbering.counterYear}. ` : '';
      message += ( numbering.factureCmpStart !== undefined && invoicesConfig.numbering.factureCounter > 0 ) ? `- you can't modify the (facture) counter start after producing ${invoicesConfig.numbering.factureCounter} (factures) this year ${invoicesConfig.numbering.counterYear}. ` : '';
      message += ( numbering.bonCommandeCmpStart !== undefined && invoicesConfig.numbering.bonCommandeCounter > 0 ) ? `- you can't modify the (bon de commande) counter start after producing ${invoicesConfig.numbering.bonCommandeCounter} (bon de commande) this year ${invoicesConfig.numbering.counterYear}. ` : '';
      message += ( numbering.inscriptionCmpStart !== undefined && invoicesConfig.numbering.inscriptionCounter > 0 ) ? `- you can't modify the inscription counter start after producing ${invoicesConfig.numbering.inscriptionCounter} (bon de commande) this year ${invoicesConfig.numbering.counterYear}. ` : '';

      return res.status(400).json({ message });
    }

    // guard 13 - minCmpDigits should be an integer between 1 and 14 inclusive
    if ( numbering.minCmpDigits !== undefined && (numbering.minCmpDigits < 1 || numbering.minCmpDigits > 14 ) ) {
      return res.status(400).json({ message: `minCmpDigits (${numbering.minCmpDigits}) should be a NUMBER between 1 and 14 inclusive` });
    }

    for (const key in numbering) {
      if (numbering[key] !== undefined) {
        invoicesConfig.numbering[key] = numbering[key];
      }
    }

    const theme = {
      font: req.body['theme.font'],
      color: req.body['theme.color']
    };

    // guard 14 - hex color value validity
    if (theme.color !== undefined && !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(theme.color)) {
      return res.status(400).json({ message: `invalid hex color value: ${theme.color}` });
    }

    // guard 15 - not supported font
    const supportedFontSet = new Set(['Lato', 'Nunito', 'Open Sans', 'Roboto', 'Rubik']);
    if (theme.font !== undefined && !supportedFontSet.has(theme.font)) {
      return res.status(400).json({ message: `the font: '${theme.font}' is not supported, the list of supported fonts: ${Array.from(supportedFontSet).join(', ')}` });
    }

    if (theme.font !== undefined) invoicesConfig.theme.font = theme.font;
    if (theme.color !== undefined) invoicesConfig.theme.color = theme.color;

    const devisPreferences = {
      showMyName: req.body['devisPreferences.showMyName'],
      showSignBlock: req.body['devisPreferences.showSignBlock'],
      introTxtEN: req.body['devisPreferences.introTxtEN'],
      closingTxtEN:req.body['devisPreferences.closingTxtEN'],
      footerEN: req.body['devisPreferences.footerEN'],
      introTxtFR: req.body['devisPreferences.introTxtFR'],
      closingTxtFR: req.body['devisPreferences.closingTxtFR'],
      footerFR: req.body['devisPreferences.footerFR'],
      saleTermsEN: req.body['devisPreferences.saleTermsEN'],
      saleTermsFR: req.body['devisPreferences.saleTermsFR']
    };

    for (const key in devisPreferences) {
      if ( devisPreferences[key] !== undefined ) {
        invoicesConfig.devisPreferences[key] = devisPreferences[key];
      }
    }


    const facturePreferences = {
      showMyName: req.body['facturePreferences.showMyName'],
      introTxtEN: req.body['facturePreferences.introTxtEN'],
      closingTxtEN:req.body['facturePreferences.closingTxtEN'],
      footerEN: req.body['facturePreferences.footerEN'],
      introTxtFR: req.body['facturePreferences.introTxtFR'],
      closingTxtFR: req.body['facturePreferences.closingTxtFR'],
      footerFR: req.body['facturePreferences.footerFR']
    };

    for (const key in facturePreferences) {
      if ( facturePreferences[key] !== undefined ) {
        invoicesConfig.facturePreferences[key] = facturePreferences[key];
      }
    }

    const bonCommandePreferences = {
      showMyName: req.body['bonCommandePreferences.showMyName'],
      introTxtEN: req.body['bonCommandePreferences.introTxtEN'],
      closingTxtEN:req.body['bonCommandePreferences.closingTxtEN'],
      footerEN: req.body['bonCommandePreferences.footerEN'],
      introTxtFR: req.body['bonCommandePreferences.introTxtFR'],
      closingTxtFR: req.body['bonCommandePreferences.closingTxtFR'],
      footerFR: req.body['bonCommandePreferences.footerFR']
    };

    for (const key in bonCommandePreferences) {
      if ( bonCommandePreferences[key] !== undefined ) {
        invoicesConfig.bonCommandePreferences[key] = bonCommandePreferences[key];
      }
    }

    
    const inscriptionPreferences = {
      showMyName: req.body['inscriptionPreferences.showMyName'],
      introTxtEN: req.body['inscriptionPreferences.introTxtEN'],
      closingTxtEN:req.body['inscriptionPreferences.closingTxtEN'],
      footerEN: req.body['inscriptionPreferences.footerEN'],
      introTxtFR: req.body['inscriptionPreferences.introTxtFR'],
      closingTxtFR: req.body['inscriptionPreferences.closingTxtFR'],
      footerFR: req.body['inscriptionPreferences.footerFR']
    };

    for (const key in inscriptionPreferences) {
      if ( inscriptionPreferences[key] !== undefined ) {
        invoicesConfig.inscriptionPreferences[key] = inscriptionPreferences[key];
      }
    }



    const updated = await invoicesConfig.save();
    return res.status(200).json({ message: 'invoices config updated successfully', updated });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal server error" });
  }

};


module.exports = { updateInvoicesConfig };
