const { createDomaine } = require('../controllers/resource-management/domaine');
const verifyToken = require('../middlewares/guardAuth');

const router = require('express').Router();

router.post("/create-domaine",verifyToken,createDomaine);


module.exports = router;