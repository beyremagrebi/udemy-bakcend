const router = require('express').Router();
const verifyToken = require("../../middlewares/guardAuth.js");
const { getLicenceById, getLicenceByEnterpriseId, updateLicence } = require('../controllers/licence');

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-licence-by-id/:id
router.get('/get-licence-by-id/:id', verifyToken, getLicenceById);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-licence-by-enterprise-id/:enterpriseId
router.get('/get-licence-by-enterprise-id/:enterpriseId', verifyToken, getLicenceByEnterpriseId);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-enterprise-licence/:id
router.patch('/update-enterprise-licence/:id', verifyToken, updateLicence);

module.exports = router;