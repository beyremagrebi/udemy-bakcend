const express = require('express');
const router = express.Router();
const controller = require('../controllers/settingsController');
const {handler} = require("../../utils/ErrorHandler");

router.get("", handler(controller.getAppSettings))

module.exports = router;
