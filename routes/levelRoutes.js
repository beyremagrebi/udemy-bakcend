const express = require('express');
const router = express.Router();

const { getAllLevels, updateLevelById, deleteLevelById,getOneLevel,getLevelsWithPagination,getSpecialitiesLevels,checkLevelReferences,deleteLevelReferences,updateLevelSpeciality } = require('../controllers/resource-management/level/index');
const verifyToken = require("../middlewares/guardAuth.js");
const { addLevel } = require('../controllers/resource-management/level/addLevel');
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
// router.post('/add-levels/:speciality',verifyToken, addLevels);

// new
router.post("/add-level",verifyToken,addLevel);
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
router.get("/get-facility-levels/:facilityId",verifyToken, getAllLevels);

// -------------------------------------------------------------------------------
router.get("/get-levels-with-pagination/:facilityId",verifyToken, getLevelsWithPagination);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-level/:levelId
router.get("/get-level/:code",verifyToken, getOneLevel);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
router.patch("/update-level/:code",verifyToken, updateLevelById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
router.delete("/delete-level/:code",verifyToken, deleteLevelById);

router.get("/get-speciality-levels/:speciality",getSpecialitiesLevels);

router.post("/check-level-references/:code",checkLevelReferences);

router.patch("/delete-level-references/:code",deleteLevelReferences);

router.patch("/update-level-speciality/:code",updateLevelSpeciality)

module.exports = router;