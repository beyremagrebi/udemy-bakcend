const fs = require('fs');
const path = require('path');

const { faker } = require("@faker-js/faker");
require("dotenv").config();

const Enterprise = require("../global/models/Enterprise.js");
const User = require("../global/models/User.js");
const { generateRandomUsers } = require("./fake-users.js");
const { generateRandomInvoicesConfig } = require('../generate-fake/fake-invoices-config.js');
const InvoicesConfig = require('../global/models/InvoicesConfig.js');


/**
 * 
 * @param {number} number 
 * @param {boolean} fileWrite 
 */
const generateFakeEnterprises = async (number, fileWrite) => {

  let enterpriseAdminsIds;
  let fakeInvoices;
  try {
    const enterprises = [];
    enterpriseAdminsIds = (await generateRandomUsers(number, "company-admin", "000000000000000000000000", true) || []).map(entAdmin => entAdmin._id);

    for (let i = 0; i < number; i++) {

      const TYPES = ["cresh", "jardinDenfent", "ecolePrimaire", "college", "lycee", "faculty", "centreDeFormation"];
      const type = TYPES.filter(() => Math.random() > 0.5);
      if (type.length === 0) type.push(TYPES[faker.number.int({ max: TYPES.length - 1 })]);

      const newFakeEnter = {
        name: faker.company.name().slice(0, 30),
        email: faker.internet.email(),
        phone: faker.phone.number("216########"),
        secondaryPhone: faker.phone.number("216########"),
        description: faker.lorem.paragraph(),
        physiqualAddress: faker.location.streetAddress(true),
        logoUrl: undefined, // default value: default-enterprise-icon.jpg
        type,
        siteWeb: faker.internet.url(),
        paymentDate: faker.date.recent({ days: 90 }).toISOString(),
        nextPaymentDate: faker.date.future({ days: 30 }).toISOString(),
        montant: faker.number.float({ max: 3_000, min: 300 }).toString(),
        billReference: faker.number.hex(99999999),
        serialNumber: faker.number.hex({ max: 268435455 }).repeat(2),
        active: faker.datatype.boolean(),
        paymentState: ["pending", "paid", "unpaid"][ faker.number.int({ max: 2 }) ],
        postCode: faker.location.zipCode("####"),
        city: faker.location.city(),
        comment: faker.lorem.paragraph(),
        enterpriseAdmin: enterpriseAdminsIds[i],
        departements: undefined, // default : empty array - update me with real data
        users: [ // update - me: with a real users
          // faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          // faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          // faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        ],
        posts: undefined, // default: empty array - update me with real data
        addedBy: undefined, // update me with real super-admin or commercial id
        speciality: undefined, // update me with real data,
        files: undefined, // default empty array: update me with real generated files...
      };
      enterprises.push(newFakeEnter);
    }

    const insertedEnterprises = await Enterprise.insertMany(enterprises);
    fakeInvoices = [];

    for (let i = 0; i < number; i++) {
      // invoices config creation + enterprise relation 
      fakeInvoices.push(await generateRandomInvoicesConfig(insertedEnterprises[i]._id, false));

      // create the enterprise file
      fs.mkdirSync(path.join(process.env.UPLOADS_FOLDER, `enterprise-${insertedEnterprises[i]._id}`, 'invoices'), { recursive: true }); // invoices folder
      fs.mkdirSync(path.join(process.env.UPLOADS_FOLDER, `enterprise-${insertedEnterprises[i]._id}`, 'images'), { recursive: true }); // images folder
      fs.copyFileSync(path.join('public/static/img', 'default-enterprise-icon.jpg'), path.join(process.env.UPLOADS_FOLDER, `enterprise-${insertedEnterprises[i]._id}`, 'images', 'default-enterprise-icon.jpg'));
      fs.copyFileSync(path.join('public/static/img', 'default-avatar-icon.jpg'), path.join(process.env.UPLOADS_FOLDER, `enterprise-${insertedEnterprises[i]._id}`, 'images', 'default-avatar-icon.jpg'));

      // company-admin ======relation======>  enterprise
      await User.findByIdAndUpdate(enterpriseAdminsIds[i], { enterprise: insertedEnterprises[i]._id });
    }

    if (fileWrite) {
      fs.writeFileSync("./generate-fake/fake-generated-enterprises.json", JSON.stringify(insertedEnterprises, null, 2));
      fs.writeFileSync("./generate-fake/fake-generated-invoices-config.json", JSON.stringify(fakeInvoices, null, 2));
    }
    console.log("-".repeat(60), "fake-inserted-enterprises", "-".repeat(60), "\n", enterprises, "\n", "-".repeat(120));

  } catch (error) {
    console.log(error.message);
    // clean up work ...
    fakeInvoices.forEach(async (fakeInvoice) => {
      await InvoicesConfig.findOneAndDelete(fakeInvoice._id);
    });

    enterpriseAdminsIds.forEach(async (entAdminId) => {
      console.log("clean up - deleting inserted fake user with id", entAdminId);
      await User.findOneAndDelete(entAdminId);
    });
    

    // why we throw an error ? because if we do not the script will close the connection with the database
    // and the clean up work needs to still connected with the database to do his work 
    throw error;
  }
};


module.exports = { generateFakeEnterprises };