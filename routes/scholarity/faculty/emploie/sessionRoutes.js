const express = require("express");
const router = express.Router();

const {
  generateTimeTableManually,
} = require("../../../../controllers/scholarity/faculty/emploie/sessionController");

router.post("/addSession", generateTimeTableManually);

module.exports = router;
