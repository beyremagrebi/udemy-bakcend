const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');
const Invoice = require('./Invoice');

class Facture extends Invoice {

  constructor({ numeration, status, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, notes, allowedTVAs,tds,stampDuty, quantite_type,facilityId  }) {
    super({ numeration, status, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, notes, allowedTVAs,tds,stampDuty, quantite_type,facilityId  });
    this.doc = new PDFDocument({ margins: { top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true });
  }

  async generatePDF(filePath, { isInsc, type }) {
    console.log('Input data:', {
      status: this.status,
      purshes: this.purshes,
      numeration: this.numeration,
      createdAt: this.createdAt,
      image: this.image,
      transmitter: this.transmitter,
      recipient: this.recipient,
      introTxt: this.introTxt,
      currency: this.currency,
      conditions: this.conditions,
      rib: this.rib,
      footerTxt: this.footerTxt,
      theme: this.theme,
      showNoneTvaMsg: this.showNoneTvaMsg,
      generalDiscount: this.generalDiscount,
      noneTvaTxt: this.noneTvaTxt,
      notes: this.notes,
      allowedTVAs: this.allowedTVAs,
      tds : this.tds ,
      stampDuty : this.stampDuty,
      quantite_type: this.quantite_type 
      
        
    });
    // Validate purshes details
    const { isValid, messages } = super.validatePurshesCalc();
    if (!isValid) {
      throw new Error(`${messages} - PDF not generated, invalid provided data`);
    }

    this.doc.pipe(fs.createWriteStream(filePath));
    let pageCounter = 0;
    this.doc.on('pageAdded', () => {
      pageCounter += 1;
    });
    this.doc.addPage();


    // Load fonts
    const fontsPaths = this.loadFonts();

    // Prepare invoice title
    const title = this.prepareTitle(isInsc, type);

    // Set the font
    this.setFont(fontsPaths);


    if (!this.theme || !this.theme.font || !this.theme.color) {
      throw new Error('Theme is not properly defined.');
    }
    // Add title and creation date
    this.addTitleAndDate(title);

    // Add transmitter and recipient details
    this.addTransmitterDetails();
    this.addRecipientDetails();

    // Add introduction text and image
    this.addIntroTextAndImage();

    // Configure table and add purchase details
    const showReducCol = !!this.purshes.find((purshe) => purshe.discount > 0);
    this.applayTVA = !this.showNoneTvaMsg && !!this.purshes.find(purshe => (purshe.tva || 0) > 0);
    await this.addPurchaseTable(showReducCol,type);

    // Add total calculations 
    this.addTotalCalculations(isInsc, type);
    // Add RIB and conditions
    this.addRIBAndConditions();

    // Add payment details
    // this.addPaymentDetails();

    // Add closing text and footer
    this.addClosingTextAndFooter();

    // Add additional page for Annexe
    this.doc.addPage();
    this.addAnnexePage();
    this.addClosingTextAndFooter(); 

    // Add pagination
    this.addPagination(pageCounter);

    // Finish PDF
    this.doc.end();




   
    return filePath;
  }
  addAnnexePage() {
   

    const paymentDetailMap = {
        typePayment: 'Type de paiement : ',
        statusPayment: 'Statut de paiement : ',
        transactionNumber: 'Numéro de virement : ',
        datePayment: 'Date de paiement : ',
        type: 'Type : ',
        chequeNumber: 'Numéro de chèque : ',
        startDate: 'Date de début : ',
        endDate: 'Date de fin : ',
        dateChequeRecu: 'Date chèque reçu : ',
        chequeGarantie: 'Chèque de garantie : ',
        versable: 'Versable : ',
        noteCheque: 'Note chèque : '
    };

    for (let i = 0; i < this.purshes.length; i += 1) {
        const purshes = this.purshes[i];
        const isInscription = purshes.type === 'Inscription';

        if (isInscription) {
            // For "Inscription" type
            this.doc.fillColor('#000000').fontSize(17).text('Annexe De Paiement');
          
            this.doc.moveDown();
            this.doc.fillColor('#000000').fontSize(12).text(`Tranche n°${i + 1} ${'-'.repeat(40)}`, 25, this.doc.y, { width: 265 });
            this.doc.moveDown();
            // Display start date for the first tranche
            if (i === 0 && purshes.startDate) {
                this.doc.fillColor("#344767").text(paymentDetailMap.startDate, 25, this.doc.y, { width: 265, continued: true });
                this.doc.fillColor("#000000").text(purshes.startDate || '', 25, this.doc.y, { width: 265 });
                this.doc.moveDown();
            }

            // Handling different payment types
            const detailsToPrint = [];

            detailsToPrint.push({ key: paymentDetailMap.typePayment, value: purshes.typePayment });

            if (purshes.typePayment === 'Chèque') {
                detailsToPrint.push({ key: paymentDetailMap.chequeNumber, value: purshes.chequeNumber });
                detailsToPrint.push({ key: paymentDetailMap.dateChequeRecu, value: purshes.dateChequeRecu });
                detailsToPrint.push({ key: paymentDetailMap.chequeGarantie, value: purshes.chequeGarantie ? 'Oui' : 'Non' });
                detailsToPrint.push({ key: paymentDetailMap.versable, value: purshes.versable });
                detailsToPrint.push({ key: paymentDetailMap.noteCheque, value: purshes.noteCheque });
            } else if (purshes.typePayment === 'Virement bancaire') {
                detailsToPrint.push({ key: paymentDetailMap.transactionNumber, value: purshes.transactionNumber });
            }

            detailsToPrint.push({ key: paymentDetailMap.statusPayment, value: purshes.statusPayment || 'unpaid' });
            if (purshes.statusPayment === 'paid') {
                detailsToPrint.push({ key: paymentDetailMap.datePayment, value: purshes.datePayment });
            }
            detailsToPrint.push({ key: paymentDetailMap.endDate, value: purshes.endDate });

            // Print each detail with spacing
            detailsToPrint.forEach(detail => {
                this.doc.fillColor("#344767").text(detail.key, 25, this.doc.y, { width: 265, continued: true });
                this.doc.fillColor("#000000").text(detail.value || '', 25, this.doc.y, { width: 265 });
                this.doc.moveDown();
            });

            this.doc.moveDown();
        } else {
            // For other types
            this.doc.fillColor('#000000').fontSize(12).text(`Article Numéro ${i + 1} ${'-'.repeat(40)}`, 25, this.doc.y, { width: 265 });
            this.doc.moveDown();

            // Handling different payment types
            const detailsToPrint = [];

            detailsToPrint.push({ key: paymentDetailMap.typePayment, value: purshes.typePayment });

            if (purshes.typePayment === 'Chèque') {
                detailsToPrint.push({ key: paymentDetailMap.chequeNumber, value: purshes.chequeNumber });
                detailsToPrint.push({ key: paymentDetailMap.dateChequeRecu, value: purshes.dateChequeRecu });
                detailsToPrint.push({ key: paymentDetailMap.chequeGarantie, value: purshes.chequeGarantie ? 'Oui' : 'Non' });
                detailsToPrint.push({ key: paymentDetailMap.versable, value: purshes.versable });
                detailsToPrint.push({ key: paymentDetailMap.noteCheque, value: purshes.noteCheque });
            } else if (purshes.typePayment === 'Virement bancaire') {
                detailsToPrint.push({ key: paymentDetailMap.transactionNumber, value: purshes.transactionNumber });
            }

            detailsToPrint.push({ key: paymentDetailMap.statusPayment, value: purshes.statusPayment || 'unpaid' });
            if (purshes.statusPayment === 'paid') {
                detailsToPrint.push({ key: paymentDetailMap.datePayment, value: purshes.datePayment });
            }

            // Print each detail with spacing
            detailsToPrint.forEach(detail => {
                this.doc.fillColor("#344767").text(detail.key, 25, this.doc.y, { width: 265, continued: true });
                this.doc.fillColor("#000000").text(detail.value || '', 25, this.doc.y, { width: 265 });
                this.doc.moveDown();
            });

            this.doc.moveDown();
        }
    }
}



  loadFonts() {
    const fontsPaths = {
      'Lato': path.join("public", 'static', 'fonts', 'Lato', 'Lato-Regular.ttf'),
      'Nunito': path.join("public", 'static', 'fonts', 'Nunito', 'Nunito-Regular.ttf'),
      'Open Sans': path.join("public", 'static', 'fonts', 'Open_Sans', 'OpenSans-Regular.ttf'),
      'Roboto': path.join("public", 'static', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
      'Rubik': path.join("public", 'static', 'fonts', 'Rubik', 'Rubik-Regular.ttf'),
    };
    return fontsPaths;
  }

  prepareTitle(isInsc, type) {
    const title = ['Facture'];
    if (isInsc && type === 'insc') {
      title.push('Inscription');
    } else if (type === 'pre-insc') {
      title.push('Pré-inscription');
    }
    title.push(this.numeration);
    return title;
  }

  setFont(fontsPaths) {
    if (!Object.prototype.hasOwnProperty.call(fontsPaths, this.theme.font)) {
      throw new Error('Invalid font name ' + this.theme.font);
    }
    this.doc.fillColor(this.theme.color).font(fontsPaths[this.theme.font]);
  }

  addTitleAndDate(title) {
    const months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    this.doc.fontSize(20).text(title.join(' '));
    this.doc.fillColor('#757575').fontSize(15).text(`${this.creationDate.getDate()} ${months[this.creationDate.getMonth()]} ${this.creationDate.getFullYear()}`);
  }

  addTransmitterDetails() {
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    
    this.doc.fillColor(this.theme.color).fontSize(14).text(`Société : ${this.transmitter.name || '-'}`, 25, 105);
    this.doc.moveDown();
    // this.doc.fontSize(10).fillColor('#757575').text('Société :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.name || '-');
   
    this.doc.fontSize(10).fillColor('#757575').text('Matricule Fiscal : ',{continued: true,lineGap: 2}).fillColor('#424242').text(this.transmitter.matriculeFiscal || '-');
    if (this.transmitter.contact) {
      this.doc.fontSize(10).fillColor('#757575').text('Télephone :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.contact || '-');
  }
    this.doc.fontSize(10).fillColor('#757575').text('Adresse :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.address || '-');
    this.doc.fontSize(10).fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.country || '-');
  //   this.doc.fillColor(this.theme.color).fontSize(14).text('Émetteur', 25, 105);
  //   this.doc.moveDown();
  //   this.doc.fontSize(10).fillColor('#757575').text('Société :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.name || '-');
  //   if (this.transmitter.contact) {
  //       this.doc.fillColor('#757575').text('Votre contact :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.contact || '-');
  //   } 
    
  //   this.doc.fillColor('#757575').text('Adresse :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.address || '-');
  //   this.doc.fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.country || '-');
  //   if (this.transmitter.email.length > 30) {
  //     this.doc.fillColor('#757575').text('Adresse email :',{ lineBreak: true } )
  //            .fillColor('#424242').text(this.transmitter.email, { lineBreak: true });
             
  // } else {
  //     this.doc.fillColor('#757575').text('Adresse email :', { continued: true, lineGap: 2 })
  //            .fillColor('#424242').text(this.transmitter.email || '-');
  
  }
    
    






addRecipientDetails() {
    this.doc.moveDown();
    this.doc.fillColor(this.theme.color).fontSize(14).text(`A ${this.recipient.name || '-'}`, 297.64, 105);
    this.doc.moveDown();
    // this.doc.fontSize(10).fillColor('#757575').text('Nom :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.name || '-');
    this.doc.fontSize(10).fillColor('#757575').text('Matricule Fiscal : ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.matriculeFiscal || '-');
    this.doc.fontSize(10).fillColor('#757575').text(`Téléphone :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.phone || '-');
    this.doc.fontSize(10).fillColor('#757575').text('Adresse :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.address || '-');
    this.doc.fontSize(10).fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.country || '-');
    // this.doc.fillColor(this.theme.color).fontSize(14).text('Destinataire', 297.64, 105);
    // this.doc.moveDown();
    // this.doc.fontSize(10).fillColor('#757575').text('Nom :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.name || '-');
    // this.doc.fillColor('#757575').text('Adresse :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.address || '-');
    // this.doc.fillColor('#757575').text('MatriculeFiscal  :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.matriculeFiscal || '-');
    // this.doc.fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.country || '-');
    // this.doc.fillColor('#757575').text(`Numéro d'entreprise :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.enterpriseNumber || '-');
    // this.doc.fillColor('#757575').text(`Numéro de TVA :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.tvaNumber || '-');
    // this.doc.fillColor('#757575').text(`Numéro de téléphone :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.phone || '-');
    // this.doc.fillColor('#757575').text(`Adresse email :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.email || '-');
}
  addIntroTextAndImage() {
  
    this.doc.text(this.introTxt, 25);
    this.doc.moveDown();
    this.doc.image(this.image.path, (595.28 - 25 - 75), 25, { fit: [75, 75] });
  }

 
  async addPurchaseTable(showReducCol,type) {
    const totalWidth = 650 - 25;
    const headers = this.prepareTableHeaders(totalWidth, showReducCol,type);
    const rows = this.prepareTableRows(showReducCol,type);

    const table = {
        title: { label: 'Détail', color: this.theme.color },
        headers,
        rows,
        options: {
            width: totalWidth,
            columnSpacing: 5,
            padding: 10,
            margin: { top: 20, bottom: 20 }, // Add margins to prevent overlap
        }
    };

    await this.doc.table(table);
}


prepareTableHeaders(totalWidth, showReducCol, type) {
  const headers = [];
  const hasInscriptionType = this.purshes.some(purchase => purchase.type === 'Inscription');
  
  
  headers.push(
    { label: hasInscriptionType ? 'Tranche' : 'Type', width: totalWidth * 0.12, headerColor: this.theme.color }
    
  );

  if (hasInscriptionType && type != "insc") {
    const quantiteSecondPart = this.quantite_type.split(' ')[1] || '';
  
    headers.push({
      label: `quantité(${quantiteSecondPart})`,width: totalWidth * 0.14,headerColor: this.theme.color
    });
  } 
   if  (type != "insc") {
    headers.push(
      { label: 'Description', width: totalWidth * 0.17, headerColor: this.theme.color },
      { label: 'Prix unitaire HT', width: totalWidth * 0.14, headerColor: this.theme.color }
    );
  
   } else {
   headers.push(
    { label: 'Description', width: totalWidth * 0.24, headerColor: this.theme.color },
    { label: 'Prix unitaire HT', width: totalWidth * 0.20, headerColor: this.theme.color }
  );
}   

  if (type !== "insc") {
    headers.push({ label: 'TVA', width: totalWidth * 0.07, headerColor: this.theme.color });
}
  if (showReducCol) {
    headers.push({ label: 'Réduction', width: totalWidth * 0.14, headerColor: this.theme.color });
  }
     if (type !=="insc") { 
  headers.push({ label: 'Total HT', width: totalWidth * 0.17, headerColor: this.theme.color });
     } else {
      headers.push({ label: 'Total ', width: totalWidth * 0.22, headerColor: this.theme.color });

     }
 
  return headers;
}
prepareTableRows(showReducCol, type) {
  const hasInscriptionType = this.purshes.some(purchase => purchase.type === 'Inscription');0
  let trancheCounter = 0

  return this.purshes.map(purshe => {
    let row = [];

    if (hasInscriptionType && purshe.type === 'Inscription') {
      trancheCounter++;
      row.push(`${trancheCounter}`);
    } else {
      row.push(purshe.type);
    }

    if (hasInscriptionType && type !=="insc") {
      row.push(this.quantite_type);
    }

    row.push(purshe.description, `(${Number(purshe.unitPriceHT)} DT)`);

    if (type !== "insc") {
      row.push(`(${purshe.tva} %)`);
    }
    
    if (showReducCol) {
      row.push(`(${purshe.discount} %)`);
    }
    
    row.push(`(${purshe.totalHT.toFixed(3)} ${this.currency})`);


    return row;
  });
}

addTotalCalculations(isInsc, type) {
  const detailedCalc = this.calculateTotal({isInsc, type});
  const leftMargin = 360; // Adjust this as per your page layout
  const textWidth = 500; // Adjust as necessary to ensure no overflow

  // Log the detailed calculations to verify correctness

  detailedCalc.forEach(({ title, value }) => {
    // Set text at left margin for left alignment
    this.doc.fillColor(this.theme.color)
      .fontSize(10)
      .text(` ${title} ------ `, leftMargin, this.doc.y, { width: textWidth, align: 'left', continued: true })
      .fillColor('#424242')
      .text(value, { align: 'left', continued: false });

    this.doc.moveDown();
  });
}
  
  

  addRIBAndConditions() {
    const ribExisting = this.rib && this.rib.iban && this.rib.bic && this.rib.titulaire;
    this.doc.moveDown();

    this.doc.fillColor(this.theme.color).fontSize(15).text(('Conditions'),25) ;

    this.doc.text((ribExisting ? 'RIB' : ''), 297.64);
 

    this.doc.fillColor('#424242').fontSize(10).text(`Conditions de règlement:  ${this.conditions.paymentTerm}`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `IBAN: ${this.rib.iban}` : ''), 297.64);
    this.doc.text(`Intérêts de retard:  ${this.conditions.lateInterest}`, 25, undefined, { lineBreak: false, width: 265 });

    this.doc.text((ribExisting ? `BIC: ${this.rib.bic}` : ''), 297.64);
    // this.doc.text((this.conditions.paymentMethod ? `Mode de règlement:  ${this.conditions.paymentMethod}` : ''), 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text(`Modalité de paiement:  ${this.conditions.modalityPayment}`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `Titulaire: ${this.rib.titulaire}` : ''), 297.64);

  }
  

  // addPaymentDetails() {
  //   const paymentDetailMap = {
  //     datePayment: 'Date de paiement : ',
  //     transactionNumber: 'Numéro de virement : ',
  //     type: 'Type : ',
  //     chequeNumber: 'Numéro de chèque : ',
  //     startDate: 'Date de début : ',
  //     endDate: 'Date de fin : '
  //   };
  //   for (let i = 0; i < this.purshes.length; i += 1) {
  //     const purshes = this.purshes[i];
  //     this.doc.text(`Tranche n°${i + 1} ${'-'.repeat(40)}`, 25, undefined, { width: 265 });
  //     for (const title in purshes) {
  //       this.doc.text((paymentDetailMap[title] + purshes[title] + (title === 'amount' ? this.currency : '')), 25, undefined, { width: 265 });
  //     }
  //   }
  // }

  addClosingTextAndFooter() {
    this.doc.text((this.conditions.closingTxt ? `NOTES: ${this.conditions.closingTxt}` : ''), 25, undefined, { lineGap: 3 });
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.text((this.footerTxt || `Facture ${this.numeration}`));
  }

  addPagination(pageCounter) {
    for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
      this.doc.switchToPage(pageNum);
      this.doc.fillColor('#424242').fontSize(8).text(`Page ${pageNum + 1} sur ${pageCounter}`, 500, 5);
    }

    
  }
 


  async saveInDB(enterpriseId,facilityId, createdBy, { isInsc, type }) {
    const dbModel = isInsc ? Inscription : FactureModel;
    const facture = new dbModel({
      type,
      status: this.status,
      numeration: this.numeration,
      purshes: this.purshes,
      theme: this.theme,
      currency: this.currency,
      transmitter: this.transmitter,
      recipient: this.recipient,
      introTxt: this.introTxt,
      imageUrl: this.image.name,
      showNoneTvaMsg: this.showNoneTvaMsg,
      generalDiscount: this.generalDiscount,
      total: this.calculateTotal({isInsc, type}),
      rib: this.rib,
      conditions: this.conditions,
      footerTxt: this.footerTxt,
      noneTvaTxt: this.noneTvaTxt,
      createdBy,
      tds:this.tds,
      stampDuty:this.stampDuty,
      quantite_type: this.quantite_type,
      notes: this.notes,
      enterpriseId,
      facilityId 
    });
  

    return await facture.save();
  }
}

module.exports = Facture;