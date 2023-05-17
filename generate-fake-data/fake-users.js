const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const bcrypt = require("bcryptjs");

require("dotenv").config();

const User = require("../models/User.js");

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...");
  })
  .catch((error) => {
    console.log(error["message"]);
  });


  
//---------------------------------------------------------------------------------------------generate random hex value and return it as a string
// const randomHexValue = (length = 24) => {
//   const hexValidChars = "1234567890abcdef";
//   const hexChars = [];
//   for(let i = 0; i < length; i++) {
//     hexChars.push(hexValidChars[Math.trunc(Math.random() * hexValidChars.length)]);
//   }
//   return hexChars.join('');
// }



const generateRandomUsers = async (number, role) => {
  const users = [];
  try {
    const phoneNumber = faker.phone.number('216 ## ### ###');
    for(let i = 0; i < number; i++) {
      const newFakeUser = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email(),
        phoneNumber,
        address: faker.location.streetAddress(),
        imageUrl: faker.internet.avatar(),
        password: await bcrypt.hash(phoneNumber, 12),
        stateZip: faker.location.zipCode(),
        enterprise: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        role: role !== undefined ? role : ["enterprise-admin", "admin", "editor", "viewer", "formateur", "student"][faker.number.int({ max: 5 })],
        siteWeb: faker.internet.url(),
        datePaiement: faker.date.recent({ days: 90 }),
        dateProchainPaiment: faker.date.future({ days: 30 }),
        montant: faker.number.float({ max: 10_000, min: 9 }).toString(),
        referenceFacture: faker.string.hexadecimal({ length: 20, prefix: '' }),
        etat: faker.finance.transactionType(),
        responsable: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        city: faker.location.city(),
        cin: faker.string.numeric(8),
        bank: faker.company.name(),
        cnssNumber: faker.string.numeric(16),
        rib: faker.string.numeric(16),
        posts: [faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()],
        likes: [faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()],
        comments: [faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()],
        invitations: [
          {
            sender: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
            receiver: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
            status: ["pending", "accepted", "rejected"][faker.number.int({ max: 2 })],
          },
        ],
        friends: [faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()],
      }
      users.push(newFakeUser);
    }

    console.log(users);
    await User.insertMany(users);

  } catch (error) {
    console.log(error["message"]);
  }
}


generateRandomUsers(+process.argv[2], process.argv[3]);