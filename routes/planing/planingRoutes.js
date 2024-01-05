const router = require("express").Router();
const { addPlanning } = require("../../controllers/planing/plan/planController");

// ------------------------------------------------------------------------------------------------------------------------- POST /add-planing/:classeCode
router.post("/add-planing/:classeCode", addPlanning);

module.exports = router;
