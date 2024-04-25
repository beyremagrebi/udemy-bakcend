const express = require("express");
const router = express.Router();

const {
  addTimeTableSettings,
  getAllTimeTablesSettings,
} = require("../../../../controllers/scholarity/faculty/emploie/timeTableSettingsController");

router.post("/addTimeTableSettings", addTimeTableSettings);
router.get("/getAllTimeTablesSettings", getAllTimeTablesSettings);

module.exports = router;
