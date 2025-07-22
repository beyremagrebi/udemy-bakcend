const { addModuleLms, updateModuleLms, deleteModuleLms, getModuleByCourses, getAllModules } = require("../controller/module-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-module", addModuleLms)
rm.put("/update-module/:moduleId", updateModuleLms)
rm.get("/get-by-courses/:courseId",getModuleByCourses )
rm.get("/get-all-module",getAllModules )
rm.delete("/delete-module/:moduleId", deleteModuleLms)
module.exports = rm;