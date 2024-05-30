const {createSemester} = require("./addSemester");
const {deleteSemester,checkSemesterReference,deleteSemesterReference} = require("./deleteSemester");
const {getAllSemesters,getOneSemester,getAllSemestresByLevel,getAllSemestresByPeriod} = require("./getSemester");
const {updateSemester,updateSemesterPeriod} = require("./updateSemester");


module.exports = {
  createSemester,
  deleteSemester,
  getAllSemesters,
  getOneSemester,
  updateSemester,
  getAllSemestresByLevel,
  updateSemesterPeriod,
  checkSemesterReference,
  deleteSemesterReference,
  getAllSemestresByPeriod
}
