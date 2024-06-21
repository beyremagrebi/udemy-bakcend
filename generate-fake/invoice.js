const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit-table'); // https://www.npmjs.com/package/pdfkit-table
const { faker } = require("@faker-js/faker");


const invoicesConfig = {
  "general": {
    "country": "Algeria",
    "devis": "Algerian DT",
    "tva": 19,
    "articleType": "Inscription",
    "tvaApplication": true,
    "noneTvaENText": "updated - Reverse charge VAT",
    "paymentTerm": "À réception",
    "paymentMethod": "Chèque",
    "lateInterest": {
      "description": "2% par mois",
      "value": 2
    },
    "noneTvaFRText": "updated - TVA non applicable, art. 293 B du CGI"
  },
  "paymentTerms": [
    "updated-payment-terms",
    "À réception",
    "Fin de mois",
    "10 jours",
    "30 jours",
    "30 jours fin de mois",
    "45 jours",
    "45 jours fin de mois",
    "60 jours",
    "60 jours fin de mois",
    "90 jours",
    "90 jours fin de mois",
    "120 jours"
  ],
  "paymentMethods": [
    "updated-payment-methods",
    "Non spécifié",
    "Espèces",
    "Chèque",
    "Virement bancaire",
    "Carte bancaire",
    "PayPal",
    "Prélèvement",
    "Letter de change",
    "Lettre de change relevé",
    "Lettre de change sans acceptation",
    "Billet à ordre"
  ],
  "articleTypes": [
    "Consulting",
    "Licence",
    "Inscription",
    "Formation"
  ],
  "numbering": {
    "minCmpDigits": 10,
    "devisCmpStart": 5,
    "factureCmpStart": 5,
    "bonCommandeCmpStart": 5,
    "bonCommandeCounter": 0,
    "counterYear": 2023,
    "devisCounter": 0,
    "factureCounter": 0,
    "format": "<doc><aa><cmp>",
    "inscriptionCmpStart": 74,
    "inscriptionCounter": 47
  },
  "theme": {
    "font": "Rubik",
    "color": "#0079C0"
  },
  "facturePreferences": {
    "showMyName": false,
    "introTxtEN": "facturePreferences.introTxtEN",
    "closingTxtEN": "facturePreferences.closingTxtEN",
    "footerEN": "facturePreferences.footerEN",
    "introTxtFR": "Factures Texte d'introduction par défaut PSTC",
    "closingTxtFR": "facturePreferences.closingTxtFR",
    "footerFR": "facturePreferences.footerFR"
  },
  "bonCommandePreferences": {
    "showMyName": true,
    "introTxtEN": "bonCommandePreferences.introTxtEN",
    "closingTxtEN": "bonCommandePreferences.closingTxtEN",
    "footerEN": "bonCommandePreferences.footerEN",
    "introTxtFR": "bonCommandePreferences.introTxtFR",
    "closingTxtFR": "bonCommandePreferences.closingTxtFR",
    "footerFR": "bonCommandePreferences.footerFR"
  },
  "devisPreferences": {
    "showMyName": true,
    "showSignBloc": true,
    "introTxtEN": "updated - devisPreferences.introTxtEN",
    "closingTxtEN": "updated - devisPreferences.closingTxtEN",
    "footerEN": "updated - devisPreferences.footerEN",
    "introTxtFR": "updated - devisPreferences.introTxtFR",
    "closingTxtFR": "updated - devisPreferences.closingTxtFR",
    "footerFR": "updated - devisPreferences.footerFR",
    "saleTermsEN": "updatd - devisPreferences.saleTermsEN",
    "saleTermsFR": "updated - devisPreferences.saleTermsFR"
  },
  "enterpriseId": {
    "$oid": "64c12d3b8082bb90c73a307b"
  },
  "tva": [
    {
      "name": "tva-2023",
      "value": 18
    },
    {
      "name": "tva-2024",
      "value": 17
    },
    {
      "name": "tva-2025",
      "value": 16
    }
  ],
  "stampDuty": [
    {
      "name": "stamp-duty-2023",
      "value": 1
    },
    {
      "name": "stamp-duty-2024",
      "value": 0.6
    }
  ],
  "tds": [
    {
      "name": "tds-2023",
      "value": 3
    },
    {
      "name": "tds-2024",
      "value": 5
    }
  ],
  "lateInterests": [
    {
      "description": "Pas d'intérêts de retard",
      "value": 0
    },
    {
      "description": "1% par mois",
      "value": 1
    },
    {
      "description": "1.5% par mois",
      "value": 1.5
    },
    {
      "description": "2% par mois",
      "value": 2
    },
    {
      "description": "Taux d'intérêt légal en vigueur",
      "value": 5
    },
    {
      "description": "3% par mois",
      "value": 3
    }
  ],
  "bankAccounts": [
    {
      "iban": "updated-ibn",
      "bic": "updated-bic",
      "titulaire": "updated-titulaire",
      "label": "updated-label"
    },
    {
      "iban": "updated-ibn-2",
      "bic": "updated-bic-2",
      "titulaire": "updated-titulaire-2",
      "label": "updated-label-2"
    }
  ]
};

const enterprise = {
  "name": "Rutherford Inc",
  "logoUrl": 'default-enterprise-icon.jpg',
  "country": "Tunisia",
  "email": "Trenton65@yahoo.com",
  "physiqualAddress": "arian / chotrana",
  "phone": "21660705273"
};

const facture = {
  numeration: 'F2300001',
  createdAt: new Date(),

  recipient: {
    name: 'esprit',
    address: 'arian / chotrana',
    country: 'Tunisia',
    enterpriseNumber : 'esprit-siren',
    activityCode: 'esprit-naf',
    tvaNumber: '19',
    phone: '70 000 000',
    webSite: 'esprit.tn'
  },

  currency: 'DT', // Dinar tunisien (DT)

  introTxtFR: `Factures Texte d'introduction par défaut PSTC`,
  
  applayTVA: true,

  purshes : (() => {
    rows = [];
    for (let i = 0; i < 10; i++) {
      const row = [
        faker.commerce.department(), // 0: Type
        faker.commerce.productDescription(), // 1: Description
        Number(faker.commerce.price()), // 2: Prix unitaire HT
        Math.round(Math.random() * 100), // 3: Quantité
      ];
      row.push([18.56, 19, 19.43][Math.floor(Math.random() * 3)]); // 4: TVA   true ? Number((Math.random() * 30).toFixed(2)) : 0
      row.push(0); // 5: Réduction   (Math.random() * 49).toFixed(2)
      
      // total ht calculation
      const price = (row[2] * row[3]);
      const reduction = price * (row[5] / 100);
      const finalPrice = Number((price - reduction).toFixed(2));
      row.push(finalPrice); // 6: Total HT
      rows.push(row);
    }
    return rows;
  })(),

  noneTvaText: '',
  calculation: {
    // with TVA
    totalHT : 'number',
    tvaList: [ { tva: 'float %', value: 'float DT' } ],
    totalTTC: 'number',
    
    // without TVA
    total: 'number',

    // commun (optional bloc)
    generalDiscount: 'number%?',
    finalHTtotal: 'number?',
  },

  rib: {
    iban: 'iban-value',
    bic: 'bic-value',
    titulaire: 'titulaire-pstc'
  },

  paymentTerm: '30 jours fin de mois',
  paymentMethod: 'Virement bancaire',
  lateInterest: '2% par mois',
  closingTxtFR: 'Factures Texte de conclusion par défaut PSTC',

  footerFR: 'Factures Pied de page par défaut PSTC' // Factures Pied de page par défaut PSTC
};


const tvaMap = {};
let totalHT = 0;

if (facture.applayTVA) {
  for (const purshe of facture.purshes) {
    // tva calculation
    const tvaKey = purshe[4];
    if (!tvaMap.hasOwnProperty(tvaKey)) tvaMap[tvaKey] = 0;
    tvaMap[tvaKey] += (tvaKey/100) * purshe[6];

    // total ht caluclation
    totalHT += purshe[6];
  }
}

const sortedTvaKeys = Object.keys(tvaMap).sort((key1, key2) => Number(key1) - Number(key2));

// guard: if ( sortedTvaKeys.length > 1 ) it's restricted to impelement a general discount...

console.log(tvaMap);


const months = [ "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre" ];

const fontsPaths = {
  'Lato': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Lato', 'Lato-Regular.ttf'),
  'Nunito': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Nunito', 'Nunito-Regular.ttf'),
  'Open Sans': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Open_Sans', 'OpenSans-Regular.ttf'),
  'Roboto': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
  'Rubik': path.join(process.env.UPLOADS_FOLDER, 'static', 'fonts', 'Rubik', 'Rubik-Regular.ttf'),
};


const creationDate = new Date(facture.createdAt);









// Create a document-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const doc = new PDFDocument({ margins: { top: 25, left: 25, bottom: 20, right: 20 }, size: 'A4', autoFirstPage: false, bufferPages: true});
let pageCounter = 0;
doc.on('pageAdded', () => {
  pageCounter += 1;
});


doc.pipe(fs.createWriteStream(path.resolve('generate-fake', `${facture.numeration}.pdf`)));
doc.addPage();


(async function(){

  // Embed a font, set the font size, and render some text
  doc.fillColor(invoicesConfig.theme.color).font(fontsPaths[invoicesConfig.theme.font])
  .fontSize(20).text(`Facture ${facture.numeration}`);
  


  doc.fillColor('#757575').fontSize(15).text(`${creationDate.getDate()} ${months[creationDate.getMonth()]} ${creationDate.getFullYear()}`);

  doc.moveDown();
  doc.moveDown();
  doc.fillColor(invoicesConfig.theme.color).text('Émetteur');
  doc.moveDown();
  doc.fontSize(10);
  doc.fillColor('#757575').text('Société :  ', { continued: true }).fillColor('#424242').text(enterprise.name);
  doc.fillColor('#757575').text('Votre contact :  ', { continued: true } ).fillColor('#424242').text(enterprise.phone);
  doc.fillColor('#757575').text('Adresse :  ',  { continued: true }).fillColor('#424242').text(enterprise.physiqualAddress);
  doc.fillColor('#757575').text('Pays :  ', { continued: true }).fillColor('#424242').text(enterprise.country);
  doc.fillColor('#757575').text('Adress email :  ', { continued: true }).fillColor('#424242').text(enterprise.email);

  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();


  doc.fillColor(invoicesConfig.theme.color).fontSize(15).text('Destinataire', 297.64, 105);
  doc.moveDown();
  doc.fontSize(10);
  doc.fillColor('#757575').text('Société :  ', { continued: true }).fillColor('#424242').text(facture.recipient.name);
  doc.fillColor('#757575').text('Adresse :  ',  { continued: true }).fillColor('#424242').text(facture.recipient.address);
  doc.fillColor('#757575').text('Pays :  ', { continued: true }).fillColor('#424242').text(facture.recipient.country);
  doc.fillColor('#757575').text(`Numéro d'entreprise :  `, { continued: true } ).fillColor('#424242').text(facture.recipient.enterpriseNumber);
  doc.fillColor('#757575').text(`Code d'activité :  `, { continued: true } ).fillColor('#424242').text(facture.recipient.activityCode);
  doc.fillColor('#757575').text(`Numéro de TVA :  `, { continued: true } ).fillColor('#424242').text(facture.recipient.tvaNumber);
  doc.fillColor('#757575').text(`Numéro de téléphone :  `, { continued: true } ).fillColor('#424242').text(facture.recipient.phone);
  doc.fillColor('#757575').text(`Site internet :  `, { continued: true } ).fillColor('#424242').text(facture.recipient.webSite);



  doc.text(facture.introTxtFR, 25);
  doc.moveDown();

  // Add an image, constrain it to a given size, and center it vertically and horizontally
  doc.image(path.join(process.env.UPLOADS_FOLDER, enterprise.logoUrl), (595.28 - 25 - 75), 25, {
    fit: [75, 75]
  });

  const totalWidth = 595.28 - 25;

  let reductionColumn;

  // table 
  const table = {
    title: { label: 'Détail', color: invoicesConfig.theme.color },
    // subtitle: "Subtitle",
    headers: (() => {
      const headers = [
        { label: 'Type', width: totalWidth*0.14, headerColor: invoicesConfig.theme.color },
        { label: 'Description', width: totalWidth*0.28, headerColor: invoicesConfig.theme.color },
        { label: 'Prix unitaire HT', width: totalWidth*0.14, headerColor: invoicesConfig.theme.color },
        { label: 'Quantité', width: totalWidth*0.10, headerColor: invoicesConfig.theme.color }
      ];

      if (facture.applayTVA) {
        headers.push({ label: 'TVA', width: totalWidth*0.06, headerColor: invoicesConfig.theme.color });
      }

      reductionColumn = !!facture.purshes.find((purshe) => purshe[5] > 0);
      console.log('reductionColumn => ', reductionColumn);

      if (reductionColumn) {
        headers.push({ label: 'Réduction', width: totalWidth*0.14, headerColor: invoicesConfig.theme.color });
      }

      headers.push({ label: 'Total HT', width: totalWidth*0.14, headerColor: invoicesConfig.theme.color });

      return headers;

    })(),

    rows: (() => {
      return facture.purshes.map(purshe => {
        const row = [purshe[0], purshe[1], purshe[2]+' DT', purshe[3]];

        if (facture.applayTVA) {
          row.push(purshe[4] + ' %');
        }

        if (reductionColumn) {
          row.push(purshe[5]+' %');
        }

        row.push(purshe[6] + ' ' + facture.currency);
        return row;
      })
    })(),

  };
  // A4 595.28 x 841.89 (portrait) (about width sizes)
  // width
  await doc.table(table);

  
  doc.font(fontsPaths[invoicesConfig.theme.font]);

  if (facture.applayTVA) {
    // with TVA
    doc.fillColor(invoicesConfig.theme.color).fontSize(13).text('Total HT     ', { lineGap: 5,  continued: true }).fillColor('#424242').text(`${totalHT} DT`);
    for (const key of sortedTvaKeys) {
      doc.fillColor(invoicesConfig.theme.color)
         .fontSize(13).text(`TVA(${key}%)     `, { lineGap: 5, continued: true })
         .fillColor('#424242').text(`${tvaMap[key].toFixed(2)} DT`);
    }
    doc.fillColor(invoicesConfig.theme.color).fontSize(13).text('Total TTC    ', { continued: true }).fillColor('#424242').text(`195,85 DT`);

  } else {
    // without TVA
    doc.fontSize(10).text(invoicesConfig.general.noneTvaFRText);
    doc.moveDown();
    doc.fillColor(invoicesConfig.theme.color).fontSize(13).text('Total    ', { continued: true }).fillColor('#424242').text(`1 647,00 DT`);
  }


  doc.moveDown();
  doc.moveDown();
  const ribExisting = facture.hasOwnProperty('rib') && facture.rib.iban && facture.rib.bic && facture.rib.titulaire;
  // Conditions + RIB (if exist)
  doc.fillColor(invoicesConfig.theme.color).fontSize(15).text('Conditions', { lineBreak: false });
  doc.text((ribExisting ? 'RIB' : ''), 297.64);

  // paymentTerm + iban (if rib exist)
  doc.moveDown();
  doc.fillColor('#424242').fontSize(10).text(`Conditions de règlement:  ${facture.paymentTerm}`, 25, undefined, { lineBreak: false, width: 265 });
  doc.text((ribExisting ? `IBAN: ${facture.rib.iban}` : ''), 297.64);

  // lateInterest + bic (if rib exist)
  doc.text(`Intérêts de retard:  ${facture.lateInterest}`, 25, undefined, { lineBreak: false, width: 265 });
  doc.text((ribExisting ? `BIC: ${facture.rib.bic}` : ''), 297.64);

  // paymentMethod (if exist) + titulaire (if rib exist)
  doc.text(`Mode de règlement:  ${facture.paymentMethod}`, 25, undefined, { lineBreak: false, width: 265 });
  doc.text((ribExisting ? `Titulaire: ${facture.rib.titulaire}` : ''), 297.64);
  
  // closingTxt if exist
  doc.text((facture.closingTxtFR ? `NOTES: ${facture.closingTxtFR}` : ''), 25, undefined, { lineGap: 3 });

  

  
  doc.text((facture.footerFR || `Facture ${facture.numeration}`), 25, 800);
  // pagination
  for (let pageNum = 0; pageNum < pageCounter; pageNum++) {
    doc.switchToPage(pageNum);
    doc.fillColor('#424242').fontSize(8).text(`Page ${pageNum+1} sur ${pageCounter}`, 500, 5);
  }

  // done!
  doc.end();
})();





/*

// Add another page
doc.addPage().fontSize(25).text('Here is some vector graphics...', 100, 100);

// Draw a triangle
doc.save().moveTo(100, 150).lineTo(100, 250).lineTo(200, 250).fill('#FF3300');

// Apply some transforms and render an SVG path with the 'even-odd' fill rule
// doc
//   .scale(0.6)
//   .translate(470, -380)
//   .path('M 250,75 L 323,301 131,161 369,161 177,301 z')
//   .fill('red', 'even-odd')
//   .restore();

// Add some text with annotations
doc
  .addPage()
  .fillColor('blue')
  .text('Here is a link!', 100, 100)
  .underline(100, 100, 160, 27, { color: '#0000FF' })
  .link(100, 100, 160, 27, 'http://google.com/');

// Finalize PDF file
doc.end();

*/