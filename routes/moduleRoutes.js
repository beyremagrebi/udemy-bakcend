const express = require('express');
const router = express.Router();

const { addModules, getAllModules, updateModuleById, deleteModuleById,getOneModule } = require("../controllers/resource-management/module/index");
const verifyToken = require("../middlewares/guardAuth.js");
const { createModules } = require('../controllers/resource-management/module/addModule');
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
router.post('/add-modules',verifyToken, createModules);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
router.get("/get-enterprise-module/:enterpriseId",verifyToken, getAllModules);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-module/:moduleId
router.get("/get-module/:moduleId",verifyToken, getOneModule)
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
router.patch("/update-module/:moduleId",verifyToken, updateModuleById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
router.delete("/delete-module/:moduleId",verifyToken, deleteModuleById);

module.exports = router;