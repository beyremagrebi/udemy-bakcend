const { addClasse, deleteClasse, getAllClasses, getOneClasse, updateClasse, getAllClassesPagination } = require("typescript-logics/college/controllers/plans-detude/classe.controller.js");
const rm = new (require("../../../utils/RouteManager"))(false);

rm.post("/add-classe", addClasse);
rm.get("/all-classes/:scholarityConfigId", getAllClasses);
rm.get("/all-classes-pagination/:scholarityConfigId", getAllClassesPagination);
rm.get("/one-classe/:id", getOneClasse);
rm.patch("/update-classe/:id", updateClasse);
rm.delete("/delete-classe/:id", deleteClasse);

module.exports = rm;