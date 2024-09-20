const rm = new (require("../../utils/RouteManager"))()

const {
  getAllModules,
  updateModuleById,
  updateModuleSemester,
  deleteModuleById,
  getOneModule,
  getModulesWithPagination,
  updateModuleLevel,
  checkModuleReferences,
  deleteModuleReferences,
} = require("../controllers/resource-management/module/index")

const { createModules } = require("../controllers/resource-management/module/addModule")
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
rm.post("/add-modules", createModules)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
rm.get("/get-facility-module/:facilityId", getAllModules)
// --------------------------------------------------------------------------

rm.get("/get-modules-with-pagination/:facilityId", getModulesWithPagination)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-module/:moduleId
rm.get("/get-module/:code", getOneModule)
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
rm.patch("/update-module/:code", updateModuleById)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
rm.delete("/delete-module/:code", deleteModuleById)

rm.patch("/update-module-level/:code", updateModuleLevel)

rm.patch("/update-module-semester/:code", updateModuleSemester)

rm.post("/check-module-references/:code", checkModuleReferences)

rm.patch("/delete-module-references/:code", deleteModuleReferences)

module.exports = rm
