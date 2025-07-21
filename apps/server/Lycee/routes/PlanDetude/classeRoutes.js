const { addClasse, deleteClasse, getAllClasses, getClassesByRolePagination, getAllClassesPagination, getOneClasse, updateClasse ,getClassesByLevel,getStudentsByClasse,getUsersByClasseId, getStudentsWithoutClasse,getStudentsByClasseId} = require("typescript-logics/lycee/controllers/plans-detude/classe.controller.js");
const { updateStudentInClasse } = require("typescript-logics/lycee/controllers/plans-detude/classe.details.controller.js");
const rm = new (require("../../../utils/RouteManager"))();
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const { verifyToken } = require("../../../middlewares/verifyToken");

rm.post("/add-classe", addClasse);
rm.get("/get-all-classes/:scholarityConfigId", getAllClasses);
rm.get("/all-classes-pagination/:scholarityConfigId", paginationMiddleware, getAllClassesPagination);
rm.get("/one-classe/:id", getOneClasse);
rm.get('/classes/byRole-pagination/:scholarityConfigId',verifyToken, paginationMiddleware, getClassesByRolePagination)
rm.patch("/update-classe/:id", updateClasse);
rm.delete("/delete-classe/:id", deleteClasse);
rm.get("/classes/by-level/:levelId", getClassesByLevel);
rm.get("/classes/:id/students", getStudentsByClasse);
rm.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId);
rm.get("/get-all-students/:facilityId/class/:classeId", getStudentsByClasseId)
rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)

// details routes:
rm.patch("/add-students-to-classe/:classeId", updateStudentInClasse);

module.exports = rm;
