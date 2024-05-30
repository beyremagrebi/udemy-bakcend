const fs = require("fs");
const mongoose = require('mongoose');
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const InvoicesConfig = require('../global/models/InvoicesConfig');
const Enterprise = require('../global/models/Enterprise');

const generateRandomInvoicesConfig = async (enterpriseId, fileWrite) => {
  
  try {

    // ----------------------------------- update-me
    let enterprise;
    try {
      enterprise = (await Enterprise.findById(enterpriseId));
    } catch (err) {
      enterprise = { _id: "000000000000000000000000", logoUrl: "default-enterprise-icon.jpg" };
    }
    if (enterprise === null) {
      // pick a random enterprise from the existing one if the enterpriseId is undefined or invalid 
      const enterprises = [...(await Enterprise.find({}))];
      enterprise = enterprises.length > 0 ? enterprises[faker.number.int({ max: enterprises.length - 1 })] : { _id: "000000000000000000000000", logoUrl: "default-enterprise-icon.jpg" };
    }
    // ----------------------------------- update-me

    
    const newInvoicesConfig = new InvoicesConfig({
      // general: {
      //   country: "Tunisia",
      //   devis: "DT",
      //   tva: 18,
      //   articleType: "Licence",
      //   tvaApplication: false,
      //   noneTvaENText : "english text to show by default if tva is not applied",
      //   noneTvaFRText : "french text to show by default if tva is not applied",
      //   paymentTerm : 'À réception',
      //   paymentMethod: 'Non spécifié',
      //   lateInterest : { description: 'Pas d\'intérêts de retard', value: 0},
      // },
    
      tva: [{ name: "tva-2023", value: 18 }, { name: "tva-2024", value: 19 }, { name: "tva-2025", value: 16 }],
      stampDuty: [{ name: "stamp-duty-2023", value: 1 }, { name: "stamp-duty-2024", value: 0.6 }],
      tds: [{ name: "tds-2023", value: 3 }, { name: "tds-2024", value: 5 }],
      // paymentTerms: ['À réception', 'Fin de mois', '10 jours', '30 jours', '30 jours fin de mois', '45 jours', '45 jours fin de mois', '60 jours', '60 jours fin de mois', '90 jours', '90 jours fin de mois', '120 jours'],
      // paymentMethods: ["Non spécifié", "Espèces", "Chèque", "Virement bancaire", "Carte bancaire", 'PayPal', 'Prélèvement', 'Letter de change', 'Lettre de change relevé', 'Lettre de change sans acceptation', 'Billet à ordre'],
      // lateInterests: [
      //   { description: 'Pas d\'intérêts de retard', value: 0},
      //   { description: '1% par mois', value: 1 },
      //   { description: '1.5% par mois', value: 1.5 },
      //   { description: '2% par mois', value: 2 },
      //   { description: 'Taux d\'intérêt légal en vigueur', value: 5 },
      // ],
      // articleTypes: ['Consulting', 'Licence', 'Inscription'],
      bankAccounts: [{
        iban: faker.finance.iban(true, 'DE'),
        bic: faker.finance.bic(),
        titulaire: faker.finance.accountName(),
        label: faker.word.words(3)
      }, {
        iban: faker.finance.iban(true, 'DE'),
        bic: faker.finance.bic(),
        titulaire: faker.finance.accountName(),
        label: faker.word.words(3)
      }, {
        iban: faker.finance.iban(true, 'DE'),
        bic: faker.finance.bic(),
        titulaire: faker.finance.accountName(),
        label: faker.word.words(3)
      }],
    
      // numbering: {
      //   format: '<doc><aa><cmp>', // the default value
      //   minCmpDigits: faker.number.int({min: 1, max: 10}), // the minimum digits length to represent the cmp value if minCmpDigits > cmp.length add (minCmpDigits - cmp.length) leading zeros in the front of cmp value
      //   devisCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if devisCounter field is greater then zero
      //   factureCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if factureCounter field is greater then zero
      //   bonCommandeCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if bonCommandeCounter field is greater then zero
      //   counterYear: undefined, // the year of counting it's essentiel to decide wether we will need to reset the counters or not...
      //   // if the current year !== counter year then we should reset the invoices counters and update the counterYear
      //   devisCounter: undefined, // 0
      //   factureCounter: undefined, // 0
      //   bonCommandeCounter: undefined, // 0
      // },
    
      theme: {
        logoUrl: enterprise.logoUrl, // retrive the enterprise logo
        font: ['Lato', 'Nunito', 'Open Sans', 'Roboto', 'Rubik'][faker.number.int({min: 0, max: 4})],
        color: faker.color.rgb()
      },
    
      facturePreferences: {
        showMyName: Math.random() > 0.5 ? true : false,
        introTxtEN: faker.lorem.sentence(),
        closingTxtEN: faker.lorem.sentence(),
        footerEN: faker.lorem.sentence(),
        introTxtFR: faker.lorem.sentence(),
        closingTxtFR: faker.lorem.sentence(),
        footerFR: faker.lorem.sentence()
      },
    
      bonCommandePreferences: {
        showMyName: Math.random() > 0.5 ? true : false,
        introTxtEN: faker.lorem.sentence(),
        closingTxtEN: faker.lorem.sentence(),
        footerEN: faker.lorem.sentence(),
        introTxtFR: faker.lorem.sentence(),
        closingTxtFR: faker.lorem.sentence(),
        footerFR: faker.lorem.sentence()
      },
      
      devisPreferences: {
        showMyName: Math.random() > 0.5 ? true : false,
        showSignBloc: Math.random() > 0.5 ? true : false,
        introTxtEN: faker.lorem.sentence(),
        closingTxtEN: faker.lorem.sentence(),
        footerEN: faker.lorem.sentence(),
        introTxtFR: faker.lorem.sentence(),
        closingTxtFR: faker.lorem.sentence(),
        footerFR: faker.lorem.sentence(),
        saleTermsEN: faker.lorem.sentence(),
        saleTermsFR: faker.lorem.sentence(),
      },

      enterpriseId: enterprise._id
    });

    await newInvoicesConfig.save();

    if (enterprise._id !== '000000000000000000000000') {
      // relation: enterprise <===> invoices config
      enterprise.invoicesConfigId = newInvoicesConfig._id;
      await enterprise.save();
    }
    
    delete newInvoicesConfig._doc._id;
    delete newInvoicesConfig._doc.enterpriseId;
    delete newInvoicesConfig._doc.createdAt;
    delete newInvoicesConfig._doc.updatedAt;
    delete newInvoicesConfig._doc.__v;

    if (fileWrite) {
      fs.writeFileSync("./generate-fake/fake-generated-invoices-config.json", JSON.stringify(newInvoicesConfig._doc, null, 2));
    }

    console.log(newInvoicesConfig._doc);

    return newInvoicesConfig._doc;
    
  } catch (error) {
    console.log(error.message);
  }
};

module.exports = { generateRandomInvoicesConfig };