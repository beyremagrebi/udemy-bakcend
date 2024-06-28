const rm = new (require("../../utils/RouteManager"))()

const {
  addClasse,
  deleteClasse,
  getAllClasses,
  getOneClasse,
  updateClasse,
  updateStudentInClasse,
  getStudentsByClasse,
  getStudentsWithoutClasse,
  getUsersByClasseId,
  getClassesByRole,
} = require("../controllers/classeController")

rm.post("/create-classe", addClasse)
rm.get("/get-all-classes/:scholarityConfigId", getAllClasses)
rm.get("/get-classe/:id", getOneClasse)
rm.get("/classes/:id/students", getStudentsByClasse)
rm.patch("/update-classe/:id", updateClasse)
rm.patch("/update-student-in-classe/:id", updateStudentInClasse)
rm.delete("/delete-classe/:id", deleteClasse)
rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)
rm.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId)
rm.get("/get-classes-by-role/:userId", getClassesByRole)

module.exports = rm
