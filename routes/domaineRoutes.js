const router = require('express').Router();

const { createDomaine,getAllDomain,getDomainByCode,checkDomaineReferences,deleteDomaine,deleteDomaineReferences,updateDomain } = require('../controllers/resource-management/domaine');

const verifyToken = require('../middlewares/guardAuth');


router.post("/create-domaine",verifyToken,createDomaine);
router.get("/all-domaines/:facilityId",verifyToken,getAllDomain);
router.get("/domaine/:code",verifyToken,getDomainByCode);

router.patch("/update-domaine/:code",updateDomain);


router.delete("/delete-domaine/:code",deleteDomaine);
router.post("/check-domaine-references/:code",verifyToken,checkDomaineReferences);
router.patch("/delete-domaine-references/:code",verifyToken,deleteDomaineReferences);

module.exports = router;