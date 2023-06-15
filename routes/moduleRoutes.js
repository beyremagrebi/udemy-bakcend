const express = require('express');
const router = express.Router();

const { addModules, getAllModules, updateModuleById, deleteModuleById } = require("../controllers/moduleControllers.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
router.post('/add-modules', addModules);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
router.get("/get-enterprise-module/:enterpriseId", getAllModules);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
router.patch("/update-module/:moduleId", updateModuleById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
router.delete("/delete-module/:moduleId", deleteModuleById);

module.exports = router;