const express = require("express");
const router = express.Router();
const verifyToken = require("../../middlewares/guardAuth.js");
const { inputValidation } = require("../controllers/cacheController.js");

router.post("/validation", verifyToken, inputValidation);

module.exports = router;