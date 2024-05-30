const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const Subject = require("../global/models/Subject.js");

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(async (dbConnection) => {
    console.log("connection with database success...");
    await generateFakeSubjects(+process.argv[2], process.argv[3]);
    dbConnection.disconnect();
  })
  .catch((error) => {
    console.log(error["message"]);
  });

const generateFakeSubjects = async (number, enterpriseId) => {
  const subjects = new Array();
  
  try {
    for(let i = 0; i < number; i++) {
      const subject = {
        name: faker.lorem.word(),
        coeff: faker.number.int({ max: 5 }),
        status: faker.datatype.boolean(),
        instructors: [],
        classes: [],
        enterpriseId: enterpriseId || "646f452a370a3aa873b4d4c8"
      };
  
      subjects.push(subject);
    }
    await Subject.insertMany(subjects);
    console.log("-".repeat(60), "fake-inserted-subjects", "-".repeat(60), "\n", subjects, "\n", "-".repeat(120));
    
  } catch (error) {
    console.log(error["message"]);
  }

};


// name: { type: String },
// coeff: { type: Number, default: 1 },
// status: { type: Boolean }, // active or not...
// instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
// classes: [{type: mongoose.Types.ObjectId, ref: "Classe" }], // throw the classes we can retrive the list of students they stady this subject
// enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }