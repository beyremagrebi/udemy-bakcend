const router = require('express').Router();
const {getScholarity} = require("../../controllers/scholarity/scholarityConfigController");
const verifyToken = require('../../middlewares/guardAuth');



router.get('/get-scholarity-info', verifyToken, getScholarity);

module.exports = router;
