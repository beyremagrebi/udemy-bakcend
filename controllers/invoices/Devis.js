const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const DevisModel = require('../../models/Devis');
const { sendEmail } = require('../../utils/email-sender');


class Devis {
  
  constructor({ numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes}) {
    
    this.numeration = numeration;
    this.image = image;
    this.creationDate = new Date(createdAt);
    this.transmitter = transmitter; // { name: string, contact?: string, address: string, country: string, email: string }
    this.recipient = recipient;
    this.introTxt = introTxt;
    this.currency = currency;
    this.purshes = purshes; // [{type: string, description: string, unitPriceHT: number, quantity: number, tva: number, discount: number, totalHT: number, totalTTC: number}]
    this.purshesFullDetail = [];
    this.showNoneTvaMsg = showNoneTvaMsg;
    this.conditions = conditions; // { paymentTerm: string, paymentMethod?: string, lateInterest: string, closingTxt?: string, generalCondition: string, devisValidity: number }
    this.pricingDetail = {};
    this.rib = rib;
    this.footerTxt = footerTxt;
    this.generalDiscount = generalDiscount;
    this.theme = theme;
    this.coordinates = coordinates;
    this.notes = notes;

    this.doc = new PDFDocument({ margins: {top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true});
    this.tvaMap = {};
    this.totalHT = 0;

    this.applayTVA;
    this.noneTvaTxt = noneTvaTxt;

    this.total;

  }

  validatePurshesCalc() {

    let isValid = true;
    let messages = [];

    for (const purshe of this.purshes) {
      if (
        typeof purshe.unitPriceHT !== 'number'
        || typeof purshe.quantity !== 'number'
        || typeof purshe.tva !== 'number'
        || typeof purshe.discount !== 'number'
        || typeof purshe.totalHT !== 'number'
        || typeof purshe.totalTTC !== 'number'
        ) {
        messages.push('invalid input types');
        isValid = false;
      }

      const totalHT = Number(((purshe.unitPriceHT * purshe.quantity) - ((purshe.discount / 100) * (purshe.unitPriceHT * purshe.quantity))).toFixed(2));
      
      if ( totalHT !== Number(purshe.totalHT.toFixed(2)) ) {
        messages.push(`totalHT(${totalHT}) !== Number(purshe.totalHT.toFixed(2))(${Number(purshe.totalHT.toFixed(2))})`);
        isValid = false;
      }

      const totalTTC = Number((totalHT + totalHT * (purshe.tva / 100)).toFixed(2));

      if ( totalTTC !== Number(purshe.totalTTC.toFixed(2)) ) {
        messages.push(`totalTTC(${totalTTC}) !== Number(purshe.totalTTC.toFixed(2))(${Number(purshe.totalTTC.toFixed(2))})`);
        isValid = false;
      }

    }

    if (isValid) {
      messages.push('all purshes list are valid');
    }

    return { isValid, messages: messages.join(', ') };
  }

  validateFinalTotalCalc() {

  }
  

  async generatePDF(filePath) {

    // guard: check purshes details validity...
    const { isValid, messages } = this.validatePurshesCalc();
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
      'Lato': path.resolve('public', 'static', 'fonts', 'Lato', 'Lato-Regular.ttf'),
      'Nunito': path.resolve('public', 'static', 'fonts', 'Nunito', 'Nunito-Regular.ttf'),
      'Open Sans': path.resolve('public', 'static', 'fonts', 'Open_Sans', 'OpenSans-Regular.ttf'),
      'Roboto': path.resolve('public', 'static', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
      'Rubik': path.resolve('public', 'static', 'fonts', 'Rubik', 'Rubik-Regular.ttf'),
    };
    const months = [ "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre" ];

    const showReducCol = !!this.purshes.find((purshe) => purshe.discount > 0); // show column of reduction

    // set the font
    if (!fontsPaths.hasOwnProperty(this.theme.font)) {
      throw new Error('Invalid font name ' + this.theme.font);
    }
  
    this.doc.fillColor(this.theme.color).font(fontsPaths[this.theme.font])
    .fontSize(20).text(`Devis ${this.numeration}`);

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
    this.applayTVA = !this.showNoneTvaMsg && (!!this.purshes.find(purshe => (purshe.tva > 0)));
    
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


    // table content
    const rows = this.purshes.map(purshe => {
      const row = [purshe.type, purshe.description, purshe.unitPriceHT.toFixed(2)+' DT', purshe.quantity];

      if (this.applayTVA) {
        row.push(purshe.tva + ' %');
      }

      if (showReducCol) {
        row.push(purshe.discount + ' %');
      }

      row.push(purshe.totalHT.toFixed(2) + ' ' + this.currency);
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


    

    const detailedCalc = this.calculateTotal();

    for (const { title, value } of detailedCalc) {
      this.doc.fillColor(this.theme.color).fontSize(13).text(title + ' ------ ', { lineGap: 5,  continued: true }).fillColor('#424242').text(value);
    }

    this.doc.moveDown();
    this.doc.moveDown();
 
    // Conditions + Signature Bloc
    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions', { lineBreak: false });

    // paymentTerm + Signature
    this.doc.moveDown();
    this.doc.fillColor('#424242').fontSize(10).text(`Conditions de règlement:  ${this.conditions.paymentTerm}`, 25, undefined, { lineBreak: false, width: 265 });

    // lateInterest + Signature
    this.doc.text(`Intérêts de retard:  ${this.conditions.lateInterest}`, 25, undefined, { lineBreak: false, width: 265 });

    // paymentMethod (if exist) + Signature
    this.doc.text(`Mode de règlement:  ${this.conditions.paymentMethod}`, 25, undefined, { lineBreak: false, width: 265 });
    
    // general conditions
    this.doc.text(`Validité du devis  ${this.conditions.devisValidity} Jours`, 25, undefined, { lineBreak: false, width: 265 });
    
    // closingTxt if exist
    this.doc.text((this.conditions.closingTxt ? `NOTES: ${this.conditions.closingTxt}` : ''), 25, undefined, { lineGap: 3 });
    this.doc.moveDown();
    this.doc.moveDown();


    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions générales de vente');
    this.doc.moveDown();
    this.doc.fillColor('#424242').fontSize(10).text(this.conditions.generalCondition);

    // footer
    this.doc.text((this.footerTxt || `Devis ${this.numeration}`));
    // pagination
    for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
      this.doc.switchToPage(pageNum);
      this.doc.fillColor('#424242').fontSize(8).text(`Page ${pageNum+1} sur ${pageCounter}`, 500, 5);
    }


    // done!
    this.doc.end();

    return filePath;
  }

  calculateTotal() {
    const detailedCalc = [];

    if (this.applayTVA) {

      let generalTotalHT = 0; // Total HT 
      let totalDiscount = 0;
      let finalTotalHT;
      let tvaList;
      let generalTotalTTC = 0;


      const tvaMap = {};

      for (let i = 0; i < this.purshes.length; i++) {
        const { tva, discount, totalHT, totalTTC } = this.purshes[i];

        generalTotalHT += totalHT;

        // tvaList
        if (!tvaMap.hasOwnProperty(tva)) tvaMap[tva] = 0;
        if ( this.generalDiscount > 0 && Object.keys(tvaMap).length > 1 ) throw new Error('we can not applay a general discount if we have a set of different tva pourcentage'); 
        tvaMap[tva] += (tva/100) * totalHT;
      }

      detailedCalc.push({ title: 'Total HT ', value: `${generalTotalHT.toFixed(2)} ${this.currency}` });

      if (this.generalDiscount > 0) {
        totalDiscount = (this.generalDiscount / 100) * generalTotalHT;
        detailedCalc.push({ title: `Remise générale (${this.generalDiscount}%) `, value: `${totalDiscount.toFixed(2)} ${this.currency}`});
        finalTotalHT = generalTotalHT - totalDiscount;
        detailedCalc.push({ title: `Total HT final `, value: `${finalTotalHT.toFixed(2)} ${this.currency}`});
      }

      const tvaMapSortedKeys = Object.keys(tvaMap).sort((key1, key2) => Number(key1) - Number(key2));

      for (const tva of tvaMapSortedKeys) {
        detailedCalc.push({ title: `TVA(${tva}%)`, value: `${tvaMap[tva].toFixed(2)} ${this.currency}`});
        generalTotalTTC += Number(tvaMap[tva].toFixed(2));
      }

      generalTotalTTC += generalTotalHT - totalDiscount;

      detailedCalc.push({ title: `Total TTC `, value: `${generalTotalTTC.toFixed(2)} ${this.currency}` });

    } else {
      let total = 0;
      let totalDiscount = 0;
      let finalTotal = 0;

      if (this.showNoneTvaMsg) {
        detailedCalc.push({ title: ``, value: `${this.noneTvaTxt}` });
      }

      for (const purshe of this.purshes) total += purshe.totalHT;
      detailedCalc.push({ title: `Total `, value: `${total} ${this.currency}` });
      
      if (this.generalDiscount > 0) {
        totalDiscount = (this.generalDiscount / 100) * total;
        detailedCalc.push({ title: `Remise générale (${this.generalDiscount}%) `, value: `${totalDiscount.toFixed(2)} ${this.currency}`});
        finalTotal = total - totalDiscount;
        detailedCalc.push({ title: `Total final `, value: `${finalTotal.toFixed(2)} ${this.currency}`});
      }

    }

    return detailedCalc;

  }

  async saveInDB(enterpriseId, createdBy) {

    const devis = new DevisModel({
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
      conditions: this.conditions,
      footerTxt: this.footerTxt,
      noneTvaTxt: this.noneTvaTxt,
      coordinates: this.coordinates,
      notes: this.notes,
      createdBy,
      enterpriseId
    });

    await devis.save();
  }

  async sendEmail(filePath, email = (this.recipient && this.recipient.email)) {
    try {
      const emailConfigs = {
        service: "Gmail",
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
        from: process.env.EMAIL_ADDRESS,
        to: email,
        subject: `devis: ${this.numeration}`,
        html: `<h3> Ci joint, vous trouverez votre devis demandé </h3>`,
        attachments: [{
          filename: this.numeration,
          path: filePath,
          contentType: 'application/pdf'
        }]
      };
      await sendEmail(emailConfigs);
    } catch (error) {
      console.log(error.message);
    }
  }

}

module.exports = Devis;