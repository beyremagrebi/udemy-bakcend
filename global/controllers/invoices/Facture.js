const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');
const Invoice = require('./Invoice');

class Facture extends Invoice {

  constructor({ facilityInfo, numeration, status, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount,studentfacture, noneTvaTxt, notes, allowedTVAs, tds, stampDuty, quantite_type, facilityId }) {
    super({ facilityInfo, numeration, status, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, notes, allowedTVAs, tds, stampDuty,studentfacture, quantite_type, facilityId });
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
      tds: this.tds,
      stampDuty: this.stampDuty,
      quantite_type: this.quantite_type,
      studentfacture:this.studentfacture,
      facilityInfo: this.facilityInfo

    });
    // Validate purshes getDate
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
    this.doc.moveDown();
    // Prepare invoice title
    const title = this.prepareTitle(isInsc, type);

    // Set the font
    this.setFont(fontsPaths);


    if (!this.theme || !this.theme.font || !this.theme.color) {
      throw new Error('Theme is not properly defined.');
    }
    // Add title and creation date
    this.addTitleAndDate(title, fontsPaths);

    // Add transmitter and recipient details
    this.addTransmitterDetails();
    this.addRecipientDetails();

    // Add introduction text and image
    this.addIntroTextAndImage();

    // Configure table and add purchase details
    const showReducCol = !!this.purshes.find((purshe) => purshe.discount > 0);
    this.applayTVA = !this.showNoneTvaMsg && !!this.purshes.find(purshe => (purshe.tva || 0) > 0);
    await this.addPurchaseTable(showReducCol, type);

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
    //this.addClosingTextAndFooter(); 

    // Add pagination
    //this.addPagination(pageCounter);
    // Draw a line above the footer for separation
    this.doc.moveDown(10); // Add space before the footer
    this.doc.moveTo(25, this.doc.page.height - 50) // Adjust vertical position for the line
      .lineTo(this.doc.page.width - 25, this.doc.page.height - 50)
      .stroke(); // Draw the line

    // Footer text with better alignment and styling
    this.doc.fillColor(this.theme.color)
      .fontSize(10).text(this.footerTxt || this.prepareTitle(isInsc, type), 25, this.doc.page.height - 40, { align: 'right' });
    if (this.facilityInfo && this.facilityInfo.email) {
      this.doc.fillColor('#757575').fontSize(8).text(`Email: ${this.facilityInfo.email}`, 25, this.doc.page.height - 40, { align: 'left' });
      // this.doc.fillColor('#757575').fontSize(8).text(`Site web: ${this.facilityInfo.siteWeb}`, 25, this.doc.page.height - 40, { align: 'center' });
    }

    // Pagination information
    for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
      this.doc.switchToPage(pageNum);
      this.doc.fillColor('#757575').fontSize(8)
        .text(`Page ${pageNum + 1} sur ${pageCounter}`, 25, this.doc.page.height - 30, { align: 'right' });
    }


    // Finish PDF
    this.doc.end();





    return filePath;
  }
  addAnnexePage() {
    const paymentDetailMap = {
      typePayment: 'Type de paiement',
      statusPayment: 'Statut de paiement',
      transactionNumber: 'Numéro de virement',
      datePayment: 'Date de paiement',
      type: 'Type',
      chequeNumber: 'Numéro de chèque',
      startDate: 'Date de début',
      endDate: 'Date de fin',
      dateChequeRecu: 'Date chèque reçu',
      chequeGarantie: 'Chèque de garantie',
      versable: 'Versable',
      noteCheque: 'Note chèque'
    };

    // Header
    this.doc.fillColor('#344767').fontSize(24).text('Annexe de paiement', { align: 'left' });
    this.doc.moveDown(1); // Space after title

    this.purshes.forEach((purshes, i) => {
      const isInscription = purshes.type === 'Inscription';
      const sectionTitle = isInscription ? `Tranche n°${i + 1}` : `Article Numéro ${i + 1}`;

      // Section Header
      /*  this.doc.fillColor('#000000').fontSize(18).text(sectionTitle, { align: 'left' });
       this.doc.moveDown(1); // Space after header
  */
      // Payment Details Table Header
      this.doc.fillColor('#000000').fontSize(16)
        .text(sectionTitle, { align: 'left' });
      this.doc.moveDown(0.2);

      // Thicker line for header
      this.doc.fillColor('#000000').lineWidth(2)
        .moveTo(25, this.doc.y).lineTo(570, this.doc.y).stroke(); // Line
      this.doc.moveDown(0.5); // Move down after line

      // Adding Payment Details in a structured table format
      const detailsToPrint = [];

      if (isInscription && i === 0 && purshes.startDate) {
        detailsToPrint.push({ key: paymentDetailMap.startDate, value: purshes.startDate });
      }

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

      detailsToPrint.push({ key: paymentDetailMap.statusPayment, value: purshes.statusPayment || 'Non payée' });
      if (purshes.statusPayment === 'paid') {
        detailsToPrint.push({
          key: paymentDetailMap.datePayment,
          value: purshes.datePayment
        });
      }
      detailsToPrint.push({ key: paymentDetailMap.endDate, value: purshes.endDate });

      // Print the details in a structured table format
      detailsToPrint.forEach((detail, index) => {
        let displayValue = detail.value;
        if (detail.key === 'Statut de paiement') {
          displayValue = displayValue === 'paid' ? 'Payée' : 'Non payée';
        }
        const isEvenRow = index % 2 === 0;
        this.doc.fillColor(isEvenRow ? "#f0f0f0" : "#ffffff"); // Alternate row shading
        this.doc.rect(25, this.doc.y, 552, 15).fill(); // Draw row background
        this.doc.fillColor("#344767").fontSize(12).text(`${detail.key}`, 30, this.doc.y + 3, { continued: true });
        this.doc.fillColor("#000000").fontSize(12).text(displayValue || '-', { align: 'right' }); // Value aligned to the right
        this.doc.moveDown(0.5); // Move down after each detail
      });


      // Clear separator for each section
      this.doc.moveDown(1);
      //this.doc.fillColor('#000000').lineWidth(2).moveTo(25, this.doc.y).lineTo(570, this.doc.y).stroke(); // Separator line
      this.doc.moveDown(1); // Extra space before the next section
    });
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
    let title;

    if (isInsc && type === 'insc') {
      title = [`Inscription N° ${this.numeration}`];
    } else if (type === 'pre-insc') {
      title = [`Pré-inscription ${this.numeration}`];
    } else {
      title = [`Facture N° ${this.numeration}`];
    }
    return title;
  }

  setFont(fontsPaths) {
    if (!Object.prototype.hasOwnProperty.call(fontsPaths, this.theme.font)) {
      throw new Error('Invalid font name ' + this.theme.font);
    }
    this.doc.fillColor(this.theme.color).font(fontsPaths[this.theme.font]);
  }

  addTitleAndDate(title, fontsPaths) {
    const months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    this.doc.fillColor(this.theme.color)
      .font(fontsPaths[this.theme.font]).fontSize(22).font('Helvetica-Bold')
      .text(title.join(' '));
    this.doc.fillColor('#757575').fontSize(12).font('Helvetica')
      .text(`${this.creationDate.getDate()} ${months[this.creationDate.getMonth()]} ${this.creationDate.getFullYear()}`);
  }

  addTransmitterDetails() {
    // Space out sections with moveDown for visual clarity
    this.doc.moveDown(3);

    this.doc.fillColor(this.theme.color).fontSize(14).text(`Société : ${(this.facilityInfo && this.facilityInfo.name) ? this.facilityInfo.name : this.transmitter.name || '-'}`, 25, 105);

    // this.doc.fontSize(10).fillColor('#757575').text('Société :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.name || '-');

    this.doc.fontSize(10).fillColor('#757575')
      .text('Matricule Fiscal : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.serialNumber) ? this.facilityInfo.serialNumber : this.transmitter.matriculeFiscal || '-');

    if (this.transmitter.contact) {
      this.doc.fontSize(10).fillColor('#757575')
        .text('Télephone : ', { continued: true, lineGap: 4 })
        .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.phone) ? this.facilityInfo.phone : this.transmitter.contact || '-');
    }
    this.doc.fontSize(10).fillColor('#757575')
      .text('Adresse : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.physiqualAddress) ? this.facilityInfo.physiqualAddress : this.transmitter.address || '-')
      .fontSize(10).fillColor('#757575').text('Pays : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.country) ? this.facilityInfo.country : this.transmitter.country || '-');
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
    this.doc.fillColor(this.theme.color).fontSize(14).text(`À : ${this.recipient.name || '-'}`, 297.64, 105);
    // this.doc.fontSize(10).fillColor('#757575').text('Nom :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.name || '-');
    this.doc.fontSize(10).fillColor('#757575').text('Matricule Fiscal : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.matriculeFiscal || '-')
      .fillColor('#757575').text(`Téléphone : `, { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.phone || '-')
      .fillColor('#757575').text('Adresse : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.address || '-')
      .fillColor('#757575').text('Pays : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.country || '-');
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


  async addPurchaseTable(showReducCol, type) {

    const a4Width = 595.28; // A4 width in portrait mode
    const leftMarginTable = 25; // Adjust this value based on your layout needs
    const rightMargin = 25; // Adjust this value for right margin
    const totalWidth = a4Width - leftMarginTable - rightMargin; // Calculate usable width

    const headers = this.prepareTableHeaders(totalWidth, showReducCol, type);
    const rows = this.prepareTableRows(showReducCol, type);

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
    let columnCount = 3; // Base column count (Tranche/Type, Description, Total HT)
    
    // Adjust column count based on conditions
    if (hasInscriptionType && type !== "insc") columnCount++;
    if (hasInscriptionType && type === "insc") columnCount ++;
    if (type !== "insc") columnCount += 2; // Prix unitaire HT, TVA
    if (showReducCol) columnCount++; // Réduction
    // Calculate dynamic width per column
    let columnWidth = totalWidth / columnCount;
  
    // For `type === "insc"`, reduce description and total columns width to prevent overflow
    if (type === "insc") {
      columnWidth = totalWidth / (columnCount + 1); // Adjust for more content in this case
    }
  
    // Rounding the column width to make sure the total width is used up
    const roundedColumnWidth = Math.floor(columnWidth);
  
    // To handle any potential rounding issue, ensure the last column takes up the remaining space
    let remainingWidth = totalWidth - (roundedColumnWidth * (columnCount - 1));
    if (remainingWidth < 0) remainingWidth = 0;
  
    // Reduce the width of the last column by 25px
    const lastColumnWidth = remainingWidth - 5;
  
    headers.push(
      { label: hasInscriptionType ? 'Tranche' : 'Type', width: roundedColumnWidth, headerColor: this.theme.color }
    );
  
    if (hasInscriptionType && type !== "insc") {
      const quantiteSecondPart = this.quantite_type.split(' ')[1] || '';
      headers.push({
        label: `quantité(${quantiteSecondPart})`, width: roundedColumnWidth, headerColor: this.theme.color
      });
    }
  
    if (type !== "insc") {
      headers.push(
        { label: 'Description', width: roundedColumnWidth, headerColor: this.theme.color },
        { label: 'Prix unitaire HT', width: roundedColumnWidth, headerColor: this.theme.color }
      );
    } else {
      headers.push(
        { label: 'Description', width: roundedColumnWidth, headerColor: this.theme.color },
        { label: 'Prix unitaire HT', width: roundedColumnWidth, headerColor: this.theme.color }
      );
    }
  
    if (type !== "insc") {
      headers.push({ label: 'TVA', width: roundedColumnWidth, headerColor: this.theme.color });
    }
  
    if (showReducCol) {
      headers.push({ label: 'Réduction', width: roundedColumnWidth, headerColor: this.theme.color });
    }
  
    if (type !== "insc") {
      headers.push({ label: 'Total HT', width: roundedColumnWidth, headerColor: this.theme.color });
    } else {
      headers.push({ label: 'Total ', width: roundedColumnWidth, headerColor: this.theme.color });
    }
  
    // Adjust the last column width to ensure the total width is used and deduct 25px
    const lastColumn = headers[headers.length - 1];
    lastColumn.width = lastColumnWidth;

    return headers;
  }
  
  

  prepareTableRows(showReducCol, type) {
    const hasInscriptionType = this.purshes.some(purchase => purchase.type === 'Inscription'); 0
    let trancheCounter = 0

    return this.purshes.map(purshe => {
      let row = [];

      if (hasInscriptionType && purshe.type === 'Inscription') {
        trancheCounter++;
        row.push(`${trancheCounter}`);
      } else {
        row.push(purshe.type);
      }

      if (hasInscriptionType && type !== "insc") {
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
    const detailedCalc = this.calculateTotal({ isInsc, type });
    const leftMargin = 350;  // Starting position for titles
    const valueMargin = 500; // Fixed position for values
    const spacingLine = 0.5;   // Adjust this value to control line spacing (1 = default)

    // Log the detailed calculations to verify correctness
    console.log("detailedCalc",detailedCalc)
    detailedCalc.forEach(({ title, value }) => {
      const currentY = this.doc.y; // Get current vertical position
      // Set text at left margin for left alignment
      this.doc.fillColor(this.theme.color)
        .fontSize(10)
        .text(` ${title}`, leftMargin, this.doc.y,
          {
            align: 'left',
            continued: false
          })

      // Render the value at the fixed value margin
      this.doc.fillColor('#424242')
        .text(value, valueMargin, currentY, {
          align: 'left',
          continued: false
        });

      // Move down to the next line with custom spacing
      this.doc.moveDown(spacingLine);
    });
  }

  addRIBAndConditions() {
    const ribExisting = this.rib && this.rib.iban && this.rib.bic && this.rib.titulaire;
    this.doc.moveDown(4);

    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions', 25);

    // Left Column: Conditions and Details
    const leftColumnX = 25; // X position for left column
    const rightColumnX = 320.64; // X position for right column
    const baseY = this.doc.y; // Base Y position for alignment

    // Align text on the same line
    this.doc.fillColor('#424242').fontSize(10);

    // Add conditions and details
    this.doc.text(`Conditions de règlement: ${this.conditions.paymentTerm}`, leftColumnX, baseY, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `IBAN: ${this.rib.iban}` : ''), rightColumnX, baseY);

    this.doc.text(`Intérêts de retard: ${this.conditions.lateInterest}`, leftColumnX, baseY + 15, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `BIC: ${this.rib.bic}` : ''), rightColumnX, baseY + 15);

    // Ensure space before Modalité de paiement
    this.doc.moveDown(2);
    this.doc.text(`Modalité de paiement: ${this.conditions.modalityPayment}`, leftColumnX, this.doc.y, { lineBreak: false, width: 265 });
    this.doc.moveDown(1);
    this.doc.text((ribExisting ? `Titulaire: ${this.rib.titulaire}` : ''), rightColumnX, this.doc.y);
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
    const baseY = this.doc.y; // Get the current Y position

    // Add closing text
    if (this.conditions.closingTxt && this.facilityInfo && this.facilityInfo.email) {
        this.doc.moveDown(1);
        this.doc.text(`NOTES: ${this.conditions.closingTxt}`, 25, baseY + 2, { lineGap: 5 });
    } else {
        this.doc.moveDown(1);
        this.doc.text(`NOTES: ${this.conditions.closingTxt}`, 25, baseY + 15, { lineGap: 5 });
    }
    // Uncomment if you want to add footer text
    // this.doc.moveDown();
    // this.doc.text((this.footerTxt || `Facture ${this.numeration}`)); 
}
  /*   addPagination(pageCounter) {
      for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
        this.doc.switchToPage(pageNum);
        this.doc.fillColor('#424242').fontSize(8).text(`Page ${pageNum + 1} sur ${pageCounter}`, 500, 5);
      }
  
      
    } */



  async saveInDB(enterpriseId, facilityId, createdBy, { isInsc, type }) {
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
      total: this.calculateTotal({ isInsc, type }),
      rib: this.rib,
      conditions: this.conditions,
      footerTxt: this.footerTxt,
      noneTvaTxt: this.noneTvaTxt,
      createdBy,
      tds: this.tds,
      stampDuty: this.stampDuty,
      quantite_type: this.quantite_type,
      notes: this.notes,
      studentfacture:this.studentfacture,
      enterpriseId,
      facilityId,
      facilityInfo: this.facilityInfo
    });
    console.log("factureeeee ",facture)


    return await facture.save();
  }
}

module.exports = Facture;