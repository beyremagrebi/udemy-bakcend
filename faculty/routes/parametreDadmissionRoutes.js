const rm = new (require("../../utils/RouteManager"))()
const { addParametreDadmission, deleteParametreDadmission, getAllParametreDadmission, getAllParametreDadmissionWithType, getOneParametreDadmission, updateParametreDadmission } = require("../controllers/parametreDadmissionController");

rm.post("/add-parametre-dadmission", addParametreDadmission);
rm.get("/get-all-parametre-dadmission/:scholarityConfigId", getAllParametreDadmission);
rm.get("/get-all-parametre-dadmission-with-type/:scholarityConfigId", getAllParametreDadmissionWithType);
rm.get("/get-one-parametre-dadmission/:id", getOneParametreDadmission);
rm.patch("/update-parametre-dadmission/:id", updateParametreDadmission);
rm.delete("/delete-parametre-dadmission/:id", deleteParametreDadmission);

module.exports = rm;
