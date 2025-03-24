const { addClasse, deleteClasse, getAllClasses, getAllClassesPagination, getOneClasse, updateClasse } = require("typescript-logics/lycee/controllers/plans-detude/classe.controller.js");
const { updateStudentInClasse } = require("typescript-logics/lycee/controllers/plans-detude/classe.details.controller.js");
const rm = new (require("../../../utils/RouteManager"))(false);
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");

rm.post("/add-classe", addClasse);
rm.get("/all-classes/:scholarityConfigId", getAllClasses);
rm.get("/all-classes-pagination/:scholarityConfigId", paginationMiddleware, getAllClassesPagination);
rm.get("/one-classe/:id", getOneClasse);
rm.patch("/update-classe/:id", updateClasse);
rm.delete("/delete-classe/:id", deleteClasse);

// details routes: 
rm.post("/add-students-to-classe/:classeId", updateStudentInClasse);

module.exports = rm;