const express = require('express');
const router = express.Router();

const { getAllModules, updateModuleById,updateModuleSemester, deleteModuleById,getOneModule,getModulesWithPagination,updateModuleLevel,checkModuleReferences,deleteModuleReferences } = require("../controllers/resource-management/module/index");
const verifyToken = require("../../middlewares/guardAuth.js");
const { createModules } = require('../controllers/resource-management/module/addModule');
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
router.post('/add-modules',verifyToken, createModules);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
router.get("/get-facility-module/:facilityId", getAllModules);
// --------------------------------------------------------------------------

router.get("/get-modules-with-pagination/:facilityId", getModulesWithPagination);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-module/:moduleId
router.get("/get-module/:code",verifyToken, getOneModule)
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
router.patch("/update-module/:code",verifyToken, updateModuleById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
router.delete("/delete-module/:code",verifyToken, deleteModuleById);

router.patch("/update-module-level/:code",verifyToken,updateModuleLevel);

router.patch("/update-module-semester/:code",verifyToken,updateModuleSemester);

router.post("/check-module-references/:code",verifyToken,checkModuleReferences);

router.patch("/delete-module-references/:code",verifyToken,deleteModuleReferences);

module.exports = router;
