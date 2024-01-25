const router = require('express').Router();
const {CreateSpecialities} = require("../../../controllers/scholarity/specialityController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-speciality",verifyToken,CreateSpecialities);
module.exports = router;