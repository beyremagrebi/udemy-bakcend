const router = require("express").Router();
const { addPlanning, getAllPlanings } = require("../../controllers/planing/plan/planController");

// ------------------------------------------------------------------------------------------------------------------------- POST /add-planing/:classeCode
router.post("/add-planing/:classeCode", addPlanning);

// ------------------------------------------------------------------------------------------------------------------------- GET /all-planings/:facilityId
router.get("/all-planings/:facilityId", getAllPlanings);

module.exports = router;
