const router = require('express').Router();
const { CreateSousPeriode, getAllSousPeriodes, getOneSousPeriode,deleteSousPeriode } = require("../../../controllers/scholarity/faculty/sousPeriodeController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-sp", verifyToken, CreateSousPeriode);
router.get("/all-sp/:scholarityConfigId", verifyToken, getAllSousPeriodes);
router.get("/get-one-sp/:sousPeriodeId", verifyToken, getOneSousPeriode);
router.delete("/delete-sp/:id", verifyToken, deleteSousPeriode);
module.exports = router;
