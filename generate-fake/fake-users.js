const fs = require("fs");
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const generateHashedPassword = require("../utils/generatePassword.js");


/**
 * 
 * @param {number} number
 * @param {string} role
 * @param {string} enterpriseId
 * @param {boolean} fileWrite
 * @returns 
 */
const generateRandomUsers = async (number, role, enterpriseId, fileWrite) => {
  const users = [];
  const fileUserInfo = [];
  const enterpriseIds = (await Enterprise.find({}, {_id: true})).map((enterprise) => enterprise._id.toString() ); // return a list of all existing enterprises ids
  try {
    for(let i = 0; i < number; i++) {
      const phoneNumber = faker.phone.number('216########');
      const { hashedPassword, plainPassword } = await generateHashedPassword();
      const newFakeUser = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        gender: Math.random() < .5 ? "male" : "female",
        email: faker.internet.email(),
        phoneNumber,
        address: faker.location.streetAddress(),
        imageUrl: undefined, // default value
        password: hashedPassword,
        stateZip: faker.location.zipCode(),
        enterprise: enterpriseId || (enterpriseIds.length > 0 && enterpriseIds[faker.number.int({ max: enterpriseIds.length - 1 })]) || "000000000000000000000000",
        role: role !== undefined ? role : ["commercial", "admin", "editor", "instructor", "student", "responsable"][faker.number.int({ max: 5 })],
        siteWeb: faker.internet.url(),
        datePaiement: faker.date.recent({ days: 90 }),
        dateProchainPaiment: faker.date.future({ days: 30 }),
        montant: faker.number.float({ max: 10_000, min: 9 }).toString(),
        referenceFacture: faker.string.hexadecimal({ length: 20, prefix: '' }),
        etat: ["enAttente", "active", "desactive"][faker.number.int({ max: 1 })], // enAttente or active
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
      fileUserInfo.push({ email: newFakeUser.email, password: plainPassword, role: newFakeUser.role, etat: newFakeUser.etat,
                          firstName: newFakeUser.firstName, lastName: newFakeUser.lastName, phoneNumber: newFakeUser.phoneNumber,
                          createdAt: new Date()
                        });
      users.push(newFakeUser);
    }

    const insertedUsers = await User.insertMany(users);
    if (fileWrite) {
      fs.writeFileSync("./generate-fake/fake-generated-users.json", JSON.stringify(fileUserInfo, null, 2));
    }
    console.log("-".repeat(60), "fake-inserted-users", "-".repeat(60), "\n", users, "\n", "-".repeat(120));
    return insertedUsers;
  } catch (error) {
    console.log(error);
  }
}

module.exports = { generateRandomUsers };