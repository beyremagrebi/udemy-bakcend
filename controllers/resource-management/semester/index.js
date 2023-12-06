const {createSemester} = require("./addSemester");
const {deleteSemester} = require("./deleteSemester");
const {getAllSemesters,getOneSemester} = require("./getSemester");
const {updateSemester} = require("./updateSemester");


module.exports = {
  createSemester,
  deleteSemester,
  getAllSemesters,
  getOneSemester,
  updateSemester
}
