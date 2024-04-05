const router = require("express").Router();
const { addPlanning, getAllPlanings, getOnePlaning, updatePlaning, deletePlaning } = require("../../controllers/planing/plan/planController");

// ------------------------------------------------------------------------------------------------------------------------- POST /add-planing/:classeCode
router.post("/add-planing/:professorId", addPlanning);

// ------------------------------------------------------------------------------------------------------------------------- GET /all-planings/:facilityId
router.get("/all-planings/:facilityId", getAllPlanings);

// ------------------------------------------------------------------------------------------------------------------------- GET /planing/:planingId
router.get("/planing/:planingId", getOnePlaning);

// ------------------------------------------------------------------------------------------------------------------------- PATCH /update-planing/:planingId
router.patch("/update-planing/:planingId", updatePlaning);

// ------------------------------------------------------------------------------------------------------------------------- DELETE /delete-planing/:planingId
router.delete("/delete-planing/:planingId", deletePlaning)

module.exports = router;
