const router = require('express').Router();
const {createFormation,getAllFormation,getOneFormation,deleteFormation,updateFormation} = require("../../../controllers/scholarity/faculty/formationController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-formation",verifyToken,createFormation);
router.get("/get-all-formations/:scholarityConfigId",verifyToken,getAllFormation);
router.get("/get-one-formation/:formationId",verifyToken,getOneFormation);
router.patch("/update-formation/:id",verifyToken,updateFormation);
router.delete("/delete-formation/:id",verifyToken,deleteFormation);

module.exports = router;
