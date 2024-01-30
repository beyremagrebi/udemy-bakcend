const router = require('express').Router();
const {createFormation,getAllFormation,getOneFormation,deleteFormation} = require("../../../controllers/scholarity/faculty/formationController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-formation",verifyToken,createFormation);
router.get("/get-all-formations/:scholarityConfigId",verifyToken,getAllFormation);
router.get("/get-one-formation/:formationId",verifyToken,getOneFormation);
router.delete("/delete-formation/:id",verifyToken,deleteFormation);

module.exports = router;
