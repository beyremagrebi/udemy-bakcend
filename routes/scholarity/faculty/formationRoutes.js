const router = require('express').Router();
const {createFormation,getAllFormation,getOneFormation} = require("../../../controllers/scholarity/formationController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-formation",verifyToken,createFormation);
router.post("/get-all-formations/:scholarityConfigId",verifyToken,getAllFormation);
router.post("/get-one-formation/:formationId",verifyToken,getOneFormation);

module.exports = router;