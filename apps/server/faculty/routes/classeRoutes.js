const rm = new (require("../../utils/RouteManager.js"))()
const { upload } = require("../../middlewares/multer.js");
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");
const { uploadPreEnterprise } = require("../../middlewares/storage-limit.js");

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
  getClassesByRolePagination,

  getStudentsByClasseId,
  getClassByStudents,
  assignStudentToClasses,
  addResultatToClass,
  DowloadResultatClasse,
  DowloadResultatClasseForStudent

} = require("../controllers/classeController.js")

rm.post("/create-classe", addClasse)
rm.get("/get-all-classes/:scholarityConfigId", getAllClasses)
rm.get("/get-classe/:id", getOneClasse)
rm.get("/classes/:scholarityConfigId/by-student", getClassByStudents)
rm.get("/classes/:id/students", getStudentsByClasse)
rm.patch("/update-classe/:id", updateClasse)
rm.patch("/update-student-in-classe/:id", updateStudentInClasse)
rm.delete("/delete-classe/:id", deleteClasse)
rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)
rm.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId)

rm.get("/get-all-students/:facilityId/class/:classeId", getStudentsByClasseId)
rm.get("/get-classes-by-Instructor/:scholarityConfigId", getClassesByRole)

rm.get("/get-classes-by-role/:scholarityConfigId", paginationMiddleware, getClassesByRolePagination)
rm.get("/all-classes-pagination/:scholarityConfigId", paginationMiddleware, getAllClassesPagination);
rm.put("/assign-Student-to-Classes/:studentId", assignStudentToClasses)

rm.put("/Add-Resultat-To-Classe/:classeId",  uploadPreEnterprise, upload.single("file"), addResultatToClass)
rm.get("/Dowload-Resultat-Classe/:classeId", DowloadResultatClasse)
rm.get("/Dowload-Resultat-Classe-ForStudent/:StudentId", DowloadResultatClasseForStudent)
module.exports = rm
