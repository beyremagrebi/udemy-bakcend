const rm = new (require("../../utils/RouteManager"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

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
  getAllClassesPagination,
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
rm.get("/get-classes-by-role/:userId/:scholarityConfigId", getClassesByRole)
rm.get("/all-classes-pagination/:scholarityConfigId", paginationMiddleware, getAllClassesPagination); // Route with pagination

module.exports = rm
