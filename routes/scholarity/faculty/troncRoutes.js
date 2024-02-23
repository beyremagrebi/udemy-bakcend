const router = require('express').Router();
const {CreateTroncs,updateTronc,deleteTronc,getAllTroncs,getOneTronc,getTroncsByDepartement } = require("../../../controllers/scholarity/faculty/troncController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-tronc", verifyToken, CreateTroncs);
router.get("/all-troncs/:scholarityConfigId", verifyToken, getAllTroncs);
router.get("/get-one-tronc/:troncId", verifyToken, getOneTronc);
router.get("/get-troncs-by-departement/:departementId", verifyToken, getTroncsByDepartement);
router.patch("/update-tronc/:id", verifyToken, updateTronc);
router.delete("/delete-tronc/:id", verifyToken, deleteTronc);
module.exports = router;
