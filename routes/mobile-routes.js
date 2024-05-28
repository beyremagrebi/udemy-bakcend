const express = require('express');
const router = express.Router();

const controller = require('../controllers/mobile.controller');

router.get("/latest-version", controller.getLatestVersion);

module.exports = router;
