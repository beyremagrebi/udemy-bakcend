const router = require('express').Router();
const {CreateSousPeriode} = require("../../../controllers/scholarity/sousPeriodeController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-sp",verifyToken,CreateSousPeriode);
module.exports = router;