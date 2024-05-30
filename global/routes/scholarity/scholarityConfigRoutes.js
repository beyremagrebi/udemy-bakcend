const router = require('express').Router();
const {getScholarity,deleteScholarity,getScholarityCenter,deleteScholarityCenter} = require("../../controllers/scholarity/scholarityConfigController");
const verifyToken = require('../../../middlewares/guardAuth');



router.get('/get-scholarity-info', verifyToken, getScholarity);
router.delete("/delete-scholarity/:scholarityConfigId", deleteScholarity);

router.get('/get-scholarity-center', verifyToken, getScholarityCenter);
router.delete("/delete-scholarity-center/:scholarityConfigId", deleteScholarityCenter);

module.exports = router;
