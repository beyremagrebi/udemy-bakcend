const fs = require('fs');
const path = require('path');

const Invoice = require('./Invoice');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const DevisModel = require('../../models/Devis');
const { sendEmail } = require('../../../utils/email-sender');


class Devis extends Invoice {
  
  constructor({ numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes, showSignBlock, allowedTVAs, etat}) {
    super({numeration, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes, allowedTVAs, etat});
    this.showSignBlock = showSignBlock;
    this.doc = new PDFDocument({ margins: {top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true});
  }
  

  async generatePDF(filePath) {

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
    

    this.doc.fillColor(this.theme.color).fontSize(14).text('Destinataire', 297.64, 105);

    this.doc.moveDown();
    this.doc.fontSize(10);
    this.doc.fontSize(10).fillColor('#757575').text('Nom :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.name);
    this.doc.fillColor('#757575').text('Adresse :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.address);    
    this.doc.moveDown();
    this.doc.moveDown();

    this.doc.fillColor('#757575').text('MatriculeFiscal  :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.matriculeFiscal);
    this.doc.moveDown();

    this.doc.fillColor('#757575').text('Pays :  ', { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.country);


    this.doc.fillColor('#757575').text(`Numéro d'entreprise :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.enterpriseNumber);


    
    this.doc.fillColor('#757575').text(`Numéro de TVA :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.tvaNumber);

   
   
    this.doc.fillColor('#757575').text(`Numéro de téléphone :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.phone);
   

    this.doc.fillColor('#757575').text(`Adresse email :  `, { continued: true, lineGap: 2 }).fillColor('#424242').text(this.recipient.email);

 
  
      this.doc.text(this.introTxt, 25);
      this.doc.moveDown();
     
      this.doc.image(this.image.path, (595.28 - 25 - 75), 25, { fit: [75, 75] });
    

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
    const leftMargin = 360; // Adjust this as per your page layout
    const textWidth = 500; // Adjust as necessary to ensure no overflow
  
    detailedCalc.forEach(({ title, value }) => {
        // Set text at left margin for left alignment
        this.doc.fillColor(this.theme.color)
            .fontSize(13)
            .text(`${title} ------ `, leftMargin, this.doc.y, { width: textWidth, align: 'left', continued: true })
            .fillColor('#424242')
            .text(value, { align: 'left', continued: false });
  
       
        this.doc.moveDown();
        //to fix condition Margin left (fadetdtny)  
    });
  
  
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    // Conditions + Signature Bloc
    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions', { lineBreak: false });
    this.doc.text((this.showSignBlock ? 'Bon pour accord' : ''), 297.64);

    // paymentTerm + Signature
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.moveDown();
    this.doc.fillColor('#424242').fontSize(10).text(`Conditions de règlement:  ${this.conditions.paymentTerm}`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((this.showSignBlock ? `À _____________________ ,  le ______ / ______ / ______ ` : ''), 297.64);

    // lateInterest + Signature et cachet
    this.doc.text(`Intérêts de retard:  ${this.conditions.lateInterest}`, 25, undefined, { lineBreak: false, width: 265 });
    if (this.showSignBlock) {
      this.doc.text(`Signature et cachet `, 297.64);
      this.doc.moveDown();
      this.doc.moveDown(); 
      this.doc.text('______________________________________________', 297.64, undefined, { lineBreak: false });
    }

    // paymentMethod (if exist) 
    this.doc.text((this.conditions.paymentMethod ? `Mode de règlement:  ${this.conditions.paymentMethod}` : ''), 25, undefined, { lineBreak: false, width: 265 });
    // devis validity days + Qualité de signataire
    this.doc.text(`Validité du devis  ${this.conditions.devisValidity} Jours`, 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((this.showSignBlock ? `Qualité de signataire` : ''), 297.64);
    
    // closingTxt if exist
    this.doc.text((this.conditions.closingTxt ? `NOTES: ${this.conditions.closingTxt}` : ''), 25, undefined, { lineBreak: false, width: 265 });
    this.doc.text((this.showSignBlock ? '______________________________________________' : ''), 297.64, undefined);

    // general conditions
    this.doc.fillColor(this.theme.color).fontSize(15).text('Conditions générales de vente', 25, undefined);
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

  async saveInDB(enterpriseId, createdBy) {

    const devis = new DevisModel({
      numeration: this.numeration,
      etat: this.etat,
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
      showSignBlock: this.showSignBlock,
      createdBy,
      enterpriseId
    });

    return await devis.save();
  }

}

module.exports = Devis;