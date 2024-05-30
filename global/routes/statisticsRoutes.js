const express = require('express');
const router = express.Router();

const verifyToken = require("../../middlewares/guardAuth.js");

const {count} = require('../controllers/statisticsController');

//----------------POST /api/count

router
    .get("/count", verifyToken, count)

module.exports = router;
