const express = require('express');
const router = express.Router();

const { addLevels, getAllLevels, updateLevelById, deleteLevelById } = require('../controllers/levelControllers.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
router.post('/add-levels', addLevels);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
router.get("/get-enterprise-levels/:enterpriseId", getAllLevels);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
router.patch("/update-level/:levelId", updateLevelById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
router.delete("/delete-level/:levelId", deleteLevelById);


module.exports = router;