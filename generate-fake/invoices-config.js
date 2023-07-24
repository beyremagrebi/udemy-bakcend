/**
 * 
 * run with help of this command:
 * $ node .\generate-fake\invoices-config.js --id <EnterpriseId> --file <fileWrite>
 * 
 * example: $ node .\generate-fake\invoices-config.js --id 64ad61f3a4d097c9ec3f9832 --file yes
 * 
 */

const mongoose = require("mongoose");
const argv = require('minimist')(process.argv.slice(2));
require("dotenv").config();

const { generateRandomInvoicesConfig } = require('./fake-invoices-config');


mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(async (dbConnection) => {
    console.log("fake-invoices-config - connection with database success...");
    await generateRandomInvoicesConfig(argv.id, (argv.file !== "false" && argv.file !== "no" && argv.file !== "N"));
    dbConnection.disconnect();
    console.log("fake-invoices-config - disconnection with database success...");
  })
  .catch((error) => {
    console.log("invoices-config-error -",error.message);
  });