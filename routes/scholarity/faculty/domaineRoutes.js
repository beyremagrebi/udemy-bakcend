const router = require('express').Router();
const {createDomaine,getAllDomain} = require("../../../controllers/scholarity/domaineController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-domaine",verifyToken,createDomaine);
router.get("/all-domaines/:scholarityConfigId",verifyToken,getAllDomain);

module.exports = router;