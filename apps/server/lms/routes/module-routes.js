const { addModuleLms, updateModuleLms, deleteModuleLms, getModuleByClass } = require("../controller/module-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-module", addModuleLms)
rm.put("/update-module/:moduleId", updateModuleLms)
rm.get("/get-by-classe/:classId",getModuleByClass )
rm.delete("/delete-module/:moduleId", deleteModuleLms)
module.exports = rm;