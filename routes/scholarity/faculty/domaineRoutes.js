const router = require('express').Router();
const { createDomaine, getAllDomain, getOneDomain } = require("../../../controllers/scholarity/faculty/domaineController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-domaine", verifyToken, createDomaine);
router.get("/all-domaines/:scholarityConfigId", verifyToken, getAllDomain);
router.get("/get-one-domaine/:domaineId", verifyToken, getOneDomain);

module.exports = router;
