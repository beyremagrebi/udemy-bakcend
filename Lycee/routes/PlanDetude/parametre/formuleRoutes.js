const rm = new (require("../../../../utils/RouteManager"))();

const { createFormule, deleteFormule, getAllFormules, getOneFormule, updateFormule } = require("../../../controllers/PlansDetude/parametre/formuleController");

rm.post("/createFormule", createFormule);
rm.get("/allFormules/:scholarityConfigId", getAllFormules);
rm.get("/oneFormule/:formuleId", getOneFormule)
rm.patch("/updateFormule/:id", updateFormule);
rm.delete("/deleteFormule/:id", deleteFormule);


module.exports = rm;
