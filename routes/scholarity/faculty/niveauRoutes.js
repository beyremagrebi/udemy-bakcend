const router = require('express').Router();
const { GenerateLevels, getAllLevels, getOneLevel, deleteLevel, getLevelByFiliere } = require("../../../controllers/scholarity/faculty/levelAndFiliereController");
const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-level", verifyToken, GenerateLevels);
router.get("/get-all-levels/:scholarityConfigId", verifyToken, getAllLevels);
router.get("/get-one-level/:levelId", verifyToken, getOneLevel);
router.get("/get-levels-by-filiere/:filiereId", verifyToken, getLevelByFiliere);
router.delete("/delete-level/:id", verifyToken, deleteLevel);
module.exports = router;
