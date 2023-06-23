const express = require('express');
const router = express.Router();

const { addLevels, getAllLevels, updateLevelById, deleteLevelById,getOneLevel } = require('../controllers/levelControllers.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
router.post('/add-levels/:speciality', addLevels);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
router.get("/get-enterprise-levels/:enterpriseId", getAllLevels);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-level/:levelId
router.get("/get-level/:levelId", getOneLevel);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
router.patch("/update-level/:levelId", updateLevelById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
router.delete("/delete-level/:levelId", deleteLevelById);


module.exports = router;