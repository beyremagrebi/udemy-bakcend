const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const bcrypt = require("bcryptjs");

require("dotenv").config();

const User = require("../models/User.js");


mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(async (dbConnection) => {
    console.log("connection with database success...");
    await generateRandomUsers(+process.argv[2], process.argv[3], process.argv[4]);
    dbConnection.disconnect();
  })
  .catch((error) => {
    console.log(error["message"]);
  });



const generateRandomUsers = async (number, role, enterpriseId) => {
  const users = [];
  try {
    const phoneNumber = faker.phone.number('216 ## ### ###');
    for(let i = 0; i < number; i++) {
      const newFakeUser = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        gender: Math.random() < .5 ? "male" : "female",
        email: faker.internet.email(),
        phoneNumber,
        address: faker.location.streetAddress(),
        imageUrl: faker.internet.avatar(),
        password: await bcrypt.hash(phoneNumber, 12),
        stateZip: faker.location.zipCode(),
        enterprise: enterpriseId || faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        role: role !== undefined ? role : ["super-admin", "commercial", "company-admin", "admin", "editor", "instructor", "student", "viewer"][faker.number.int({ max: 7 })],
        siteWeb: faker.internet.url(),
        datePaiement: faker.date.recent({ days: 90 }),
        dateProchainPaiment: faker.date.future({ days: 30 }),
        montant: faker.number.float({ max: 10_000, min: 9 }).toString(),
        referenceFacture: faker.string.hexadecimal({ length: 20, prefix: '' }),
        etat: ["enAttente", "active", "desactive"][faker.number.int({ max: 2 })],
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
        classe: faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(),
        classes: [] //[faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase(), faker.string.hexadecimal({ length: 24, prefix: ''}).toLowerCase()]
      }
      users.push(newFakeUser);
    }

    await User.insertMany(users);
    console.log("-".repeat(60), "fake-inserted-users", "-".repeat(60), "\n", users, "\n", "-".repeat(120));

  } catch (error) {
    console.log(error["message"]);
  }
}