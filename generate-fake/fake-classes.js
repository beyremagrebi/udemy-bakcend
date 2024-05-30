const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
require("dotenv").config();

const Classe = require("../global/models/Classe.js");

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(async (dbConnection) => {
    console.log("connection with database success...");
    await generateFakeClasses(+process.argv[2], process.argv[3]);
    dbConnection.disconnect();
  })
  .catch((error) => {
    console.log(error["message"]);
  });

const generateFakeClasses = async (number, enterpriseId) => {
  const classes = new Array();
  
  try {
    for(let i = 0; i < number; i++) {
      const classe = {
        name: faker.lorem.word(),
        type: ["onsite", "online"][Math.random() > 0.5 ? 1 : 0],
        students: [],                                                      // students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
        instructors: [],                                                  // instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
        matieres: [],                                                    // matiers: [{type: mongoose.Types.ObjectId, ref: "Subject" }],
        enterpriseId: enterpriseId || "646f452a370a3aa873b4d4c8"        // enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
      };
  
      classes.push(classe);
    }
    await Classe.insertMany(classes);
    console.log("-".repeat(60), "fake-inserted-classes", "-".repeat(60), "\n", classes, "\n", "-".repeat(120));
    
  } catch (error) {
    console.log(error["message"]);
  }

};
