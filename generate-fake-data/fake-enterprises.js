const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const Enterprise = require("../models/Enterprise.js");

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...");
  })
  .catch((error) => {
    console.log(error["message"]);
  });




//---------------------------------------------------------------------------------------------generate random hex value and return it as a string
const randomHexValue = (length) => {
  const hexValidChars = "1234567890abcdef";
  const hexChars = [];
  for(let i = 0; i < length; i++) {
    hexChars.push(hexValidChars[Math.trunc(Math.random() * hexValidChars.length)]);
  }
  return hexChars.join('');
}




const generateFakeEnterprises = async (number) => {
  try {
    const enterprises = [];

    for (let i = 0; i < number; i++) {
      const newFakeEnter = {
        name: faker.company.name(),
        email: faker.internet.email(),
        phone: faker.phone.number("+216 ## ### ###"),
        description: faker.lorem.paragraph(),
        physiqualAddress: faker.location.streetAddress(true),
        logoUrl: faker.image.urlLoremFlickr({ category: "business" }),
        siteWeb: faker.internet.url(),
        paymentDate: faker.date.recent({ days: 90 }).toISOString(),
        nextPaymentDate: faker.date.future({ days: 30 }).toISOString(),
        montant: faker.number.float({ max: 3_000, min: 300 }).toString(),
        billReference: faker.number.hex(99999999),
        serialNumber: faker.number.hex(99999999),
        active: faker.datatype.boolean(),
        paymentState: ["pending", "paid", "unpaid"][
          faker.number.int({ max: 2 })
        ],
        postCode: faker.location.zipCode("####"),
        city: faker.location.city(),
        enterpriseAdmin: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), // generate random valid hex string with lenght of 24
        users: [
          faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        ],
        posts: [faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
          faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()]
      };

      enterprises.push(newFakeEnter);
    }

    console.log(enterprises);
    await Enterprise.insertMany(enterprises);
  } catch (error) {
    console.log(error["message"]);
  }
};

generateFakeEnterprises(+process.argv[2]);
