const router = require('express').Router();
const {GenerateLevels} = require("../../../controllers/scholarity/levelAndFiliereController");
const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-level",verifyToken,GenerateLevels);
module.exports = router;