const fs = require('fs');
const path = require('path');

const Invoice = require('./Invoice');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const DevisModel = require('../../models/Devis');

class Devis extends Invoice {

  constructor({ facilityInfo, numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes, showSignBlock, allowedTVAs, tds, stampDuty, etat }) {
    super({ facilityInfo, numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes, allowedTVAs, tds, stampDuty, etat });
    this.showSignBlock = showSignBlock;
    this.doc = new PDFDocument({ margins: { top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true });
  }

  async generatePDF(filePath) {
    // guard: check purshes details validity...
    const { isValid, messages } = super.validatePurshesCalc();
    if (!isValid) {
      console.log(super.validatePurshesCalc)
      throw new Error(`${messages} - pdf not generated, invalid provided data`);
    }
    this.doc.pipe(fs.createWriteStream(filePath));
    let pageCounter = 0;
    this.doc.on('pageAdded', () => {
      pageCounter += 1;
    });
    this.doc.addPage();

    // list of the available fonts names
    const fontsPaths = {
      'Lato': path.resolve('public', 'static', 'fonts', 'Lato', 'Lato-Regular.ttf'),
      'Nunito': path.resolve('public', 'static', 'fonts', 'Nunito', 'Nunito-Regular.ttf'),
      'Open Sans': path.resolve('public', 'static', 'fonts', 'Open_Sans', 'OpenSans-Regular.ttf'),
      'Roboto': path.resolve('public', 'static', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
      'Rubik': path.resolve('public', 'static', 'fonts', 'Rubik', 'Rubik-Regular.ttf'),
    };
    const months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

    const showReducCol = !!this.purshes.find((purshe) => purshe.discount > 0); // show column of reduction

    // set the font
    if (!Object.prototype.hasOwnProperty.call(fontsPaths, this.theme.font)) {
      throw new Error('Invalid font name ' + this.theme.font);
    }
    this.doc.moveDown();
    // Title with larger font and bold style
    this.doc.fillColor(this.theme.color)
      .font(fontsPaths[this.theme.font]).fontSize(22).font('Helvetica-Bold')
      .text(`Devis N° ${this.numeration}`);
    // Date in a smaller, lighter color, with some padding for spacing
    this.doc  // Adds space between title and date
      .fillColor('#757575').fontSize(12).font('Helvetica')
      .text(`${this.creationDate.getDate()} ${months[this.creationDate.getMonth()]} ${this.creationDate.getFullYear()}`);

    // Space out sections with moveDown for visual clarity
    this.doc.moveDown(3);

    // Transmitter Information (Left Column)
    this.doc.fillColor(this.theme.color)
      .fontSize(14).text(`Société : ${(this.facilityInfo && this.facilityInfo.name) ? this.facilityInfo.name : this.transmitter.name || '-'}`, 25, 105);

    // Add more spacing and style for each subsequent information
    this.doc.fontSize(10).fillColor('#757575')
      .text('Matricule Fiscal : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.serialNumber) ? this.facilityInfo.serialNumber : this.transmitter.matriculeFiscal || '-');

    if (this.transmitter.contact) {
      this.doc.fontSize(10).fillColor('#757575')
        .text('Téléphone : ', { continued: true, lineGap: 4 })
        .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.phone) ? this.facilityInfo.phone : this.transmitter.contact || '-');
    }

    this.doc.fontSize(10).fillColor('#757575')
      .text('Adresse : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.physiqualAddress) ? this.facilityInfo.physiqualAddress :this.transmitter.address || '-')
      .fontSize(10).fillColor('#757575').text('Pays : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text((this.facilityInfo && this.facilityInfo.country) ? this.facilityInfo.country : this.transmitter.country || '-');

    // Add space between transmitter and recipient information
    this.doc.moveDown(2);

    // Recipient Information (Right Column)
    this.doc.fillColor(this.theme.color).fontSize(14)
      .text(`À : ${this.recipient.name || '-'}`, 297.64, 105);

    this.doc.fontSize(10).fillColor('#757575')
      .text('Matricule Fiscal : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.matriculeFiscal || '-')
      .fontSize(10).fillColor('#757575').text('Téléphone : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.phone || '-')
      .fontSize(10).fillColor('#757575').text('Adresse : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.address || '-')
      .fontSize(10).fillColor('#757575').text('Pays : ', { continued: true, lineGap: 4 })
      .fillColor('#424242').text(this.recipient.country || '-');

    this.doc.text(this.introTxt, 25);
    this.doc.moveDown();
    this.doc.image(this.image.path, (595.28 - 25 - 75), 25, { fit: [75, 75] });
    // applay tva if showNoneTvaMsg == false and at least one of the purshes tva is greater then 0
    this.applayTVA = !this.showNoneTvaMsg && (!!this.purshes.find(purshe => (purshe.tva > 0)));

    const a4Width = 595.28; // A4 width in portrait mode
    const leftMarginTable = 25; // Adjust this value based on your layout needs
    const rightMargin = 20; // Adjust this value for right margin
    const totalWidth = a4Width - leftMarginTable - rightMargin; // Calculate usable width

    // Base headers
    const baseHeaders = [
      { label: 'Quantité', property: 'quantity', width: totalWidth * 0.10, renderer: null },
      { label: 'Type', property: 'type', width: totalWidth * 0.14, renderer: null },
      { label: 'Description', property: 'description', width: totalWidth * 0.28, renderer: null },
      { label: 'Prix unitaire HT', property: 'unitPriceHT', width: totalWidth * 0.14, renderer: (value) => `${Number(value).toFixed(2)} DT` },
    ];

    // Add optional headers
    if (this.applayTVA) {
      baseHeaders.push({ label: 'TVA', property: 'tva', width: totalWidth * 0.06, renderer: (value) => `${value} %` });
    }

    if (showReducCol) {
      baseHeaders.push({ label: 'Réduction', property: 'discount', width: totalWidth * 0.14, renderer: (value) => `${value} %` });
    }

    baseHeaders.push({ label: 'Total HT', property: 'totalHT',width : (!this.applayTVA && !showReducCol)
      ? totalWidth * 0.34
      : (this.applayTVA && showReducCol)
      ? totalWidth * 0.14
      : (this.applayTVA && !showReducCol)
      ? totalWidth * 0.28
      : totalWidth * 0.2, renderer: (value) => `${Number(value).toFixed(2)} ${this.currency}` });

    // Calculate total width of included headers
    const usedWidth = baseHeaders.reduce((sum, header) => sum + header.width, 0);
    const remainingWidth = totalWidth - usedWidth; // Remaining width to distribute
    // Adjust widths of included headers proportionally
    baseHeaders.forEach(header => {
      if (header.width) {
        header.width += (header.width / usedWidth) * remainingWidth; // Distribute remaining width
      }
    });

    // Define the rows data
    const rows = this.purshes.map(purshe => ({
      quantity: purshe.quantity,
      type: purshe.type,
      description: purshe.description,
      unitPriceHT: purshe.unitPriceHT,
      tva: purshe.tva,
      discount: purshe.discount,
      totalHT: purshe.totalHT,
    }));

    // Define the table structure
    const table = {
      title: { label: 'Détail' },
      headers: baseHeaders,
      datas: rows,
    };

    // Render the table
    await this.doc.table(table, {
      prepareHeader: () => this.doc.font("Helvetica").fontSize(10),
      prepareRow: (row, indexColumn, indexRow, rectRow) => {
        /*  this.doc.font("Helvetica").fontSize(8);
         // Apply alternating background colors
          if (indexColumn === 0) {
           this.doc.addBackground(rectRow, indexRow % 2 ? 'blue' : 'green', 0.15);
         }  */
      },
    });

    // Move down after the table is rendered
    this.doc.moveDown(1);

    const detailedCalc = this.calculateTotal({ summary: "devis" });
    const leftMargin = 400;  // Starting position for titles
    const valueMargin = 500; // Fixed position for values
    const spacingLine = 0.5;   // Adjust this value to control line spacing (1 = default)

    // Loop through each calculation item
    detailedCalc.forEach(({ title, value }) => {
      const currentY = this.doc.y; // Get current vertical position

      // Render the title at the left margin
      this.doc.fillColor(this.theme.color)
        .fontSize(10)
        .text(`${title}`, leftMargin, currentY, {
          align: 'left',
          continued: false // Ensures no continuation on the same line
        });

      // Render the value at the fixed value margin
      this.doc.fillColor('#424242')
        .text(value, valueMargin, currentY, {
          align: 'left',
          continued: false
        });

      // Move down to the next line with custom spacing
      this.doc.moveDown(spacingLine);
    });

    // Add spacing before conditions section
    this.doc.moveDown(4);

    // Conditions Header
    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions', 25);

    // Left Column: Conditions and Details
    const leftColumnX = 25; // X position for left column
    const rightColumnX = 297.64; // X position for right column

    // Payment Terms
    this.doc.fillColor('#424242')
      .fontSize(10)
      .text(`Conditions de règlement:  ${this.conditions.paymentTerm}`, leftColumnX, undefined, { lineBreak: false, width: 265 });

    // Late Interest
    this.doc.text(`Intérêts de retard:  ${this.conditions.lateInterest}`, leftColumnX, undefined, { lineBreak: false, width: 265 });

    // Payment Method (if it exists)
    this.doc.text((this.conditions.paymentMethod ? `Mode de règlement:  ${this.conditions.paymentMethod}` : ''), leftColumnX, undefined, { lineBreak: false, width: 265 });

    // Devis Validity
    this.doc.text(`Validité du devis  ${this.conditions.devisValidity} Jours`, leftColumnX, undefined, { lineBreak: false, width: 265 });

    // Closing Text (if it exists)
    this.doc.text((this.conditions.closingTxt ? `NOTES: ${this.conditions.closingTxt}` : ''), leftColumnX, undefined, { lineBreak: false, width: 265 });

    // Right Column: Signature Block
    if (this.showSignBlock) {
      this.doc.moveDown(4); // Space before signature block
      //this.doc.fillColor(this.theme.color).fontSize(10).text('Signature', rightColumnX);

      // Signature line
      this.doc.text(`À _____________________ ,  le ______ / ______ / ______ `, rightColumnX);
      this.doc.moveDown();
      // Signature and stamp
      this.doc.text(`Signature et cachet`, rightColumnX + 80);
      this.doc.moveDown(4);
    }


    // Draw a line above the footer for separation
    this.doc.moveDown(10); // Add space before the footer
    this.doc.moveTo(25, this.doc.page.height - 50) // Adjust vertical position for the line
      .lineTo(this.doc.page.width - 25, this.doc.page.height - 50)
      .stroke(); // Draw the line

    // Footer text with better alignment and styling
    this.doc.fillColor(this.theme.color)
      .fontSize(10).text(this.footerTxt || `Devis N° ${this.numeration}`, 25, this.doc.page.height - 40, { align: 'right' });
    if (this.facilityInfo && this.facilityInfo.email) {
      this.doc.fillColor('#757575').fontSize(8).text(`Email: ${this.facilityInfo.email}`, 25, this.doc.page.height - 40, { align: 'left' });
      this.doc.fillColor('#757575').fontSize(8).text(`Site web: ${this.facilityInfo.siteWeb}`, 25, this.doc.page.height - 40, { align: 'center' });
    }

    // Pagination information
    for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
      this.doc.switchToPage(pageNum);
      this.doc.fillColor('#757575').fontSize(8)
        .text(`Page ${pageNum + 1} sur ${pageCounter}`, 25, this.doc.page.height - 30, { align: 'right' });
    }


    // done!
    this.doc.end();

    return filePath;
  }

  async saveInDB(enterpriseId, facilityId, createdBy) {

    const devis = new DevisModel({
      numeration: this.numeration,
      etat: this.etat,
      purshes: this.purshes,
      theme: this.theme,
      currency: this.currency,
      transmitter: this.transmitter,
      recipient: this.recipient,
      introTxt: this.introTxt,
      imageUrl: this.image.name,
      showNoneTvaMsg: this.showNoneTvaMsg,
      generalDiscount: this.generalDiscount,
      total: this.calculateTotal({ summary: "devis" }),
      conditions: this.conditions,
      footerTxt: this.footerTxt,
      noneTvaTxt: this.noneTvaTxt,
      coordinates: this.coordinates,
      notes: this.notes,
      showSignBlock: this.showSignBlock,
      tds: this.tds,
      stampDuty: this.stampDuty,
      createdBy,
      enterpriseId,
      facilityId,
      facilityInfo: this.facilityInfo
    });

    return await devis.save();
  }

}

module.exports = Devis;