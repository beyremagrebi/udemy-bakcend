const router = require('express').Router();
const {CreateFiliere} = require("../../../controllers/scholarity/filiereController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-filiere",verifyToken,CreateFiliere);

module.exports = router;