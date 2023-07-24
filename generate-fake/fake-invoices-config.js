const fs = require("fs");
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const InvoicesConfig = require('../models/InvoicesConfig');
const Enterprise = require('../models/Enterprise');

console.log("fake invoices config is runing ...");

const generateRandomInvoicesConfig = async (enterpriseId, fileWrite) => {
  try {


    let enterprise;
    if (enterpriseId !== undefined) {
      enterprise = (await Enterprise.findById(enterpriseId, { logoUrl: true })) || { _id: "000000000000000000000000", logoUrl: "default-enterprise-icon.jpg" };
    } else {
      const enterprises = [...(await Enterprise.find({}, { _id: true, logoUrl: true }))];
      enterprise = enterprises.length > 0 ? enterprises[faker.number.int({ max: enterprises.length - 1 })] : { _id: "000000000000000000000000", logoUrl: "default-enterprise-icon.jpg" };
    }

    console.log(enterprise);

    const newInvoicesConfig = new InvoicesConfig({
      general: {
        country: "Tunisia",
        devis: "DT",
        tva: 18,
        articleType: "licence",
        tvaApplication: false,
        noneTvaENText : "english text to show by default if tva is not applied",
        noneTvaFRText : "french text to show by default if tva is not applied",
        paymentTerm : "60 jours",
        paymentMethod: "virement bancaire",
        lateInterest : 3.5,
      },
    
      tva: [{ name: "tva-2023", value: 18 }, { name: "tva-2024", value: 19 }, { name: "tva-2025", value: 16 }],
      stampDuty: [{ name: "stamp-duty-2023", value: 1 }, { name: "stamp-duty-2024", value: 0.6 }],
      tds: [{ name: "tds-2023", value: 3 }, { name: "tds-2024", value: 5 }],
      paymentTerms: ["10 jours", "60 jours"],
      paymentMethods: ["virement bancaire", "non spécifié", "espèce", "chéque", "prélévement", "carte bancaire"],
      lateInterests: [1.5, 2, 3.5],
      articleTypes: ["consulting", "licence", "inscription"],
      bankAccounts: [{
        iban: faker.finance.iban(true, 'DE'),
        bic: faker.finance.bic(),
        titulaire: faker.finance.accountName(),
        label: faker.word.words(3)
      }],
    
      numbering: {
        format: '<doc><aa><cmp>', // the default value
        minCmpDigits: faker.number.int({min: 1, max: 10}), // the minimum digits length to represent the cmp value if minCmpDigits > cmp.length add (minCmpDigits - cmp.length) leading zeros in the front of cmp value
        devisCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if devisCounter field is greater then zero
        factureCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if factureCounter field is greater then zero
        bonCommandeCmpStart: faker.number.int({min: 0, max: 500}), // it's restricted to update it if bonCommandeCounter field is greater then zero
        counterYear: Number, // the year of counting it's essentiel to decide wether we will need to reset the counters or not...
        // if the current year !== counter year then we should reset the invoices counters and update the counterYear
        devisCounter: 0,
        factureCounter: 0,
        bonCommandeCounter: 0,
      },
    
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

    console.log(newInvoicesConfig);

  } catch (error) {
    console.log(error);
  }
};

module.exports = { generateRandomInvoicesConfig };