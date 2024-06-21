const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');

const Invoice = require('./Invoice');

class Facture extends Invoice {
  
  constructor({ numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, paymentDetails, noneTvaTxt, notes, allowedTVAs }) {
    super({numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, paymentDetails, noneTvaTxt, notes, allowedTVAs});
    this.doc = new PDFDocument({ margins: {top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true});
  }
  
  async generatePDF(filePath, {isInsc, type}) {

    // guard: check purshes details validity...
    const { isValid, messages } = super.validatePurshesCalc();
    if (!isValid) {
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
      'Lato': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Lato', 'Lato-Regular.ttf'),
      'Nunito': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Nunito', 'Nunito-Regular.ttf'),
      'Open Sans': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Open_Sans', 'OpenSans-Regular.ttf'),
      'Roboto': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
      'Rubik': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Rubik', 'Rubik-Regular.ttf'),
    };
    const months = [ "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre" ];

    const showReducCol = !!this.purshes.find((purshe) => purshe.discount > 0); // show column of reduction

    // set the font
    if (!fontsPaths.hasOwnProperty(this.theme.font)) {
      throw new Error('Invalid font name ' + this.theme.font);
    }
    
    const title = ['Facture'];
    if (isInsc && type === 'insc') {
      title.push('Inscription');
    } else if (type === 'pre-insc') {
      title.push('Pré-inscription');
    }
    title.push(this.numeration);

    this.doc.fillColor(this.theme.color).font(fontsPaths[this.theme.font])
    .fontSize(20).text(title.join(' '));

    this.doc.fillColor('#757575').fontSize(15).text(`${this.creationDate.getDate()} ${months[this.creationDate.getMonth()]} ${this.creationDate.getFullYear()}`);

    // { name: string, contact?: string, address: string, country: string, email: string }
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.fillColor(this.theme.color).text('Émetteur');
    this.doc.moveDown();
    this.doc.fontSize(10);
    this.doc.fillColor('#757575').text('Société :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.name);
    if (this.transmitter.contact) {
      this.doc.fillColor('#757575').text('Votre contact :  ', { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.transmitter.contact);
    }
    this.doc.fillColor('#757575').text('Adresse :  ',  { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.address);
    this.doc.fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.country);
    this.doc.fillColor('#757575').text('Adress email :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.transmitter.email);

    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    

    this.doc.fillColor(this.theme.color).fontSize(15).text('Destinataire', 297.64, 105);
    this.doc.moveDown();
    this.doc.fontSize(10);
    this.doc.fillColor('#757575').text('Nom :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.name);
    this.doc.fillColor('#757575').text('Adresse :  ',  { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.address);
    this.doc.fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.country);
    this.doc.fillColor('#757575').text(`Numéro d'entreprise :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.enterpriseNumber);
    this.doc.fillColor('#757575').text(`Code d'activité :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.activityCode);
    this.doc.fillColor('#757575').text(`Numéro de TVA :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.tvaNumber);
    this.doc.fillColor('#757575').text(`Numéro de téléphone :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.phone);
    this.doc.fillColor('#757575').text(`Adresse email :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.email);
    this.doc.fillColor('#757575').text(`Site internet :  `, { continued: true, lineGap: 2 } ).fillColor('#424242').text(this.recipient.webSite);


    this.doc.text(this.introTxt, 25);
    this.doc.moveDown();

    // Add an image, constrain it to a given size, and center it vertically and horizontally
    this.doc.image(this.image.path, (595.28 - 25 - 75), 25, {
      fit: [75, 75]
    });


    // applay tva if showNoneTvaMsg == false and at least one of the purshes tva is greater then 0
    this.applayTVA = !this.showNoneTvaMsg && (!!this.purshes.find(purshe => ((purshe.tva || 0) > 0)));
    
    //----------------------------------------------------------------------------------------------------- table configuration part
    const totalWidth = 595.28 - 25;
    // header row
    const headers = [
      { label: 'Type', width: totalWidth*0.14, headerColor: this.theme.color },
      { label: 'Description', width: totalWidth*0.28, headerColor: this.theme.color },
      { label: 'Prix unitaire HT', width: totalWidth*0.14, headerColor: this.theme.color },
      { label: 'Quantité', width: totalWidth*0.10, headerColor: this.theme.color }
    ];
    if (this.applayTVA) {
      headers.push({ label: 'TVA', width: totalWidth*0.06, headerColor: this.theme.color });
    }
    if (showReducCol) {
      headers.push({ label: 'Réduction', width: totalWidth*0.14, headerColor: this.theme.color });
    }
    headers.push({ label: 'Total HT', width: totalWidth*0.14, headerColor: this.theme.color });


    // table content (purshases rows)
    const rows = this.purshes.map(purshe => {
      const row = [purshe.type, purshe.description, `(${Number(purshe.unitPriceHT)} DT)`, purshe.quantity];

      if (this.applayTVA) {
        row.push(`(${purshe.tva} %)`);
      }

      if (showReducCol) {
        row.push(`(${purshe.discount} %)`);
      }

      row.push(`(${purshe.totalHT.toFixed(3)} ${this.currency})`);
      return row;
    });


    // table 
    const table = {
      title: { label: 'Détail', color: this.theme.color },
      // subtitle: "Subtitle",
      headers,
      rows,
    };

    // A4 595.28 x 841.89 (portrait) (about width sizes)
    //-------------------------------( table creation  )
    await this.doc.table(table);

    this.doc.font(fontsPaths[this.theme.font]);


    

    const detailedCalc = super.calculateTotal();

    for (const { title, value } of detailedCalc) {
      this.doc.fillColor(this.theme.color).fontSize(13).text(title + ' ------ ', { lineGap: 5,  continued: true }).fillColor('#424242').text(value);
    }

    this.doc.moveDown();
    this.doc.moveDown();
    const ribExisting = this.rib && this.rib.iban && this.rib.bic && this.rib.titulaire;
    // Conditions + RIB (if exist)
    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions', { lineBreak: false });
    this.doc.text((ribExisting ? 'RIB' : ''), 297.64);

    // paymentTerm + iban (if rib exist)
    this.doc.moveDown();
    this.doc.fillColor('#424242').fontSize(10).text(`Conditions de règlement:  ${this.conditions.paymentTerm}`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `IBAN: ${this.rib.iban}` : ''), 297.64);

    // lateInterest + bic (if rib exist)
    this.doc.text(`Intérêts de retard:  ${this.conditions.lateInterest}`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `BIC: ${this.rib.bic}` : ''), 297.64);

    // paymentMethod (if exist) + titulaire (if rib exist)
    this.doc.text((this.conditions.paymentMethod ? `Mode de règlement:  ${this.conditions.paymentMethod}` : ''), 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((ribExisting ? `Titulaire: ${this.rib.titulaire}` : ''), 297.64);
    

    const paymentDetailMap = {
      amount: 'Montant : ',
      date: 'Date : ',
      transactionNumber: 'Numéro de virement : ',
      attachedFile: 'pièce jointe : ',
      type: 'Type: ',
      chequeNumber: 'Numéro de chéque : ',
      percentage: 'Pourcentage : %',
      startDate: 'Date début : ',
      endDate: 'Date de fin : '
    };

    
    for (let i = 0; i < this.paymentDetails.length; i += 1) {
      const paymentDetail = this.paymentDetails[i];
      this.doc.text(`tranche n°${i+1} ${'-'.repeat(40)}`, 25, undefined, { width: 265 });
      for (const title in paymentDetail) {
        this.doc.text((paymentDetailMap[title] + paymentDetail[title] + (title === 'amount' ? this.currency : '')), 25, undefined, { width: 265 });
      }
    }
    
    // closingTxt if exist
    this.doc.text((this.conditions.closingTxt ? `NOTES: ${this.conditions.closingTxt}` : ''), 25, undefined, { lineGap: 3 });
    this.doc.moveDown();
    this.doc.moveDown();

    // footer
    this.doc.text((this.footerTxt || `Facture ${this.numeration}`));
    // pagination
    for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
      this.doc.switchToPage(pageNum);
      this.doc.fillColor('#424242').fontSize(8).text(`Page ${pageNum+1} sur ${pageCounter}`, 500, 5);
    }


    // done!
    this.doc.end();

    return filePath;
  }


  async saveInDB(enterpriseId, createdBy, {isInsc, type}) {
    const dbModel = isInsc ? Inscription : FactureModel;
    const facture = new dbModel({
      type,
      numeration: this.numeration,
      purshes: this.purshes,
      currency: this.currency,
      transmitter: this.transmitter,
      recipient: this.recipient,
      introTxt: this.introTxt,
      imageUrl: this.image.name,
      showNoneTvaMsg: this.showNoneTvaMsg,
      generalDiscount: this.generalDiscount,
      total: this.calculateTotal(),
      rib: this.rib,
      conditions: this.conditions,
      footerTxt: this.footerTxt,
      noneTvaTxt: this.noneTvaTxt,
      createdBy,
      paymentDetails: this.paymentDetails,
      notes: this.notes,
      enterpriseId});

    return await facture.save();
  }


}

module.exports = Facture;