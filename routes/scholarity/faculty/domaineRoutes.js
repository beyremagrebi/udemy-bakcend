const router = require('express').Router();
const { createDomaine, getAllDomain, getOneDomain, updateDomain, deleteDomaine } = require("../../../controllers/scholarity/faculty/domaineController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-domaine", verifyToken, createDomaine);
router.get("/all-domaines/:scholarityConfigId", verifyToken, getAllDomain);
router.get("/get-one-domaine/:domaineId", verifyToken, getOneDomain);
router.put("/update-domaine/:id", verifyToken, updateDomain);
router.delete("/delete-domaine/:id", verifyToken, deleteDomaine);

module.exports = router;
