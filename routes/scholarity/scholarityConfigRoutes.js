const router = require('express').Router();
const {getScholarity,deleteScholarity} = require("../../controllers/scholarity/scholarityConfigController");
const verifyToken = require('../../middlewares/guardAuth');



router.get('/get-scholarity-info', verifyToken, getScholarity);
router.delete("/delete-scholarity/:scholarityConfigId", deleteScholarity);

module.exports = router;
