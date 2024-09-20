const rm = new (require("../../utils/RouteManager"))()

const {
  createSemester,
  getAllSemestresByPeriod,
  deleteSemester,
  getAllSemesters,
  getOneSemester,
  updateSemester,
  getAllSemestresByLevel,
  updateSemesterPeriod,
  checkSemesterReference,
  deleteSemesterReference,
} = require("../controllers/resource-management/semester/index")

rm.post("/create-semester", createSemester)
rm.get("/all-semesters/:facilityId", getAllSemesters)
rm.get("/one-semester/:code", getOneSemester)
rm.get("/all-semesters-by-level/:levelCode", getAllSemestresByLevel)
rm.get("/all-semester-by-period/:periodCode", getAllSemestresByPeriod)

rm.patch("/update-semester/:code", updateSemester)
rm.patch("/update-semester-period/:code", updateSemesterPeriod)
rm.delete("/delete-semester/:code", deleteSemester)

rm.patch("/delete-semester-references/:code", deleteSemesterReference)
rm.post("/check-semester-references/:code", checkSemesterReference)

module.exports = rm
