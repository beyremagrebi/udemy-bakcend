/**
 * 
 * run with help of this command:
 *
 * $ node .\generate-fake\enterprises.js --number <UsersNumber> --file <fileWrite>
 * 
 * example: $ node .\`generate-fake\users.js --number 5 --role admin --id 64ad61f3a4d097c9ec3f9832 --file yes
 * 
 */

const mongoose = require("mongoose");
const argv = require('minimist')(process.argv.slice(2));

const { generateFakeEnterprises } = require("./fake-enterprises.js");

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(async (dbConnection) => {
    console.log("fake-enterprises - connection with database success...");
    console.log(argv);
    await generateFakeEnterprises((argv.number || Math.trunc(Math.random() * 100)), (argv.file !== "false" && argv.file !== "no" && argv.file !== "N"));
    dbConnection.disconnect();
    console.log("fake-enterprises - disconnection with database success...");
  })
  .catch((error) => {
    console.log(error.message);
  });