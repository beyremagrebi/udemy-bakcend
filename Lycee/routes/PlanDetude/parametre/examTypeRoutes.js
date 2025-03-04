const rm = new (require("../../../../utils/RouteManager"))()

const { createExamType, deleteExamType, getAllExamType, getOneExamType, updateExamType } = require("../../../controllers/PlansDetude/parametre/examTypeController");


rm.post("/create", createExamType);
rm.get("/all/:scholarityConfigId", getAllExamType);
rm.get("/one/:examTypeId", getOneExamType);
rm.delete("/delete/:id", deleteExamType);
rm.patch("/update/:id", updateExamType);

module.exports = rm;
