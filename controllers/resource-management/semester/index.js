const {createSemester} = require("./addSemester");
const {deleteSemester} = require("./deleteSemester");
const {getAllSemesters,getOneSemester,getAllSemestresByLevel} = require("./getSemester");
const {updateSemester,updateSemesterLevel} = require("./updateSemester");


module.exports = {
  createSemester,
  deleteSemester,
  getAllSemesters,
  getOneSemester,
  updateSemester,
  getAllSemestresByLevel,
  updateSemesterLevel
}
