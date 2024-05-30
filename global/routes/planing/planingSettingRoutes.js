const router = require("express").Router();
const { createPlaningSetting, getAllPlaningSettings, getOnePlaningSetting, updatePlaningSetting, deletePlaningSetting } = require("../../controllers/planing/planingSetting/planSettingController");
const verifyToken = require('../../../middlewares/guardAuth');

// POST /add-planing-setting
router.post("/add-planing-setting", verifyToken, createPlaningSetting);

// GET /all-planing-settings/:facilityId
router.get("/all-planing-settings/:facilityId", verifyToken, getAllPlaningSettings);

// GET /planing-setting/:settingId
router.get("/planing-setting/:settingId", verifyToken, getOnePlaningSetting);

// PATCH /update-planing-setting/:settingId
router.patch("/update-planing-setting/:settingId", verifyToken, updatePlaningSetting);

// DELETE /delete-planing-setting/:settingId
router.delete("/delete-planing-setting/:settingId", verifyToken, deletePlaningSetting);

module.exports = router;
