const { addClasse, deleteClasse,getClassesByRolePagination, getAllClasses, getOneClasse, updateClasse, getAllClassesPagination,getClassesByLevel,getStudentsByClasse, getUsersByClasseId, getStudentsWithoutClasse,getStudentsByClasseId} = require("typescript-logics/college/controllers/plans-detude/classe.controller.js");
const { updateStudentInClasse } = require("typescript-logics/college/controllers/plans-detude/classe.details.controller.js");
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const { verifyToken } = require("../../../middlewares/verifyToken");

const rm = new (require("../../../utils/RouteManager"))(false);

rm.post("/add-classe", addClasse);
rm.get("/all-classes/:scholarityConfigId", getAllClasses);
rm.get("/all-classes-pagination/:scholarityConfigId", getAllClassesPagination);
rm.get("/one-classe/:id", getOneClasse);
rm.patch("/update-classe/:id", updateClasse);
rm.delete("/delete-classe/:id", deleteClasse);
rm.get("/classes/by-level/:levelId", getClassesByLevel);
rm.get("/classes/:id/students", getStudentsByClasse);
rm.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId);
rm.get("/get-all-students/:facilityId/class/:classeId", getStudentsByClasseId)
rm.get('/classes/byRole-pagination/:scholarityConfigId',verifyToken, paginationMiddleware, getClassesByRolePagination)
rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)
rm.patch("/add-students-to-classe/:classeId", updateStudentInClasse);

module.exports = rm;
