const router = require('express').Router();
const {CreateSpecialities,getAllSpecialities,getOneSpeciality} = require("../../../controllers/scholarity/faculty/specialityController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-speciality",verifyToken,CreateSpecialities);
router.get("/all-specialities/:scholarityConfigId",verifyToken,getAllSpecialities);
router.get("/get-one-speciality/:specialityId",verifyToken,getOneSpeciality);
module.exports = router;
