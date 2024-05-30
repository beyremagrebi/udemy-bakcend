const router = require("express").Router();
const { addPlanning, getAllPlanings, getOnePlaning, updatePlaning, deletePlaning } = require("../../controllers/planing/plan/planController");
const verifyToken = require('../../../middlewares/guardAuth');

// ------------------------------------------------------------------------------------------------------------------------- POST /add-planing/:classeCode
router.post("/add-planing/:professorId",verifyToken, addPlanning);

// ------------------------------------------------------------------------------------------------------------------------- GET /all-planings/:facilityId
router.get("/all-planings/:facilityId",verifyToken, getAllPlanings);

// ------------------------------------------------------------------------------------------------------------------------- GET /planing/:planingId
router.get("/planing/:planingId",verifyToken,getOnePlaning);

// ------------------------------------------------------------------------------------------------------------------------- PATCH /update-planing/:planingId
router.patch("/update-planing/:planingId",verifyToken, updatePlaning);

// ------------------------------------------------------------------------------------------------------------------------- DELETE /delete-planing/:planingId
router.delete("/delete-planing/:planingId",verifyToken, deletePlaning)

module.exports = router;
