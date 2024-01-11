
const mongoose = require('mongoose');
const Period = require('../models/Period');
const Level = require('../models/Level');
const Facility = require('../models/Facility');
const Speciality = require('../models/Speciality');
const Classe = require('../models/Classe');
const Subject = require('../models/Subject');
const _Module = require('../models/_Module');
const Semester = require('../models/Semester');
const Departement = require('../models/Departement');
const Planing = require("../models/planing/Planing");
const Session = require("../models/planing/Session");

// Connect to the actual application database in a testing environment
beforeAll(async () => {
  await mongoose.connect('mongodb://localhost:27017/square');
  mongoose.model('Period', Period.schema.get());
  mongoose.model('Level', Level.schema);
  mongoose.model('Facility', Facility.schema);
  mongoose.model('Speciality', Speciality.schema);
  mongoose.model('Classe', Classe.schema);
  mongoose.model('Subject', Subject.schema);
  mongoose.model('Module', _Module.schema);
  mongoose.model('Semester', Semester.schema);
  mongoose.model('Departement', Departement.schema);
  mongoose.model("Planing",Planing.schema);
  mongoose.model("Session",Session.schema);
});

// Close the database connection after all tests
afterAll(async () => {
  await mongoose.disconnect();
});
