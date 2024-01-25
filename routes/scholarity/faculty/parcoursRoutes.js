const router = require('express').Router();
const {CreateParcours} = require("../../../controllers/scholarity/parcoursController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-parcours",verifyToken,CreateParcours);
module.exports = router;