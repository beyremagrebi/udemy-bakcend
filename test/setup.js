
const mongoose = require('mongoose');
const Period = require('../global/models/Period');
const Level = require('../global/models/Level');
const Facility = require('../global/models/Facility');
const Speciality = require('../global/models/Speciality');
const Classe = require('../global/models/Classe');
const Subject = require('../global/models/Subject');
const _Module = require('../global/models/_Module');
const Semester = require('../global/models/Semester');
const Departement = require('../global/models/Departement');
const Planing = require("../faculty/models/planing/Planing");
const Session = require("../faculty/models/planing/Session");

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
