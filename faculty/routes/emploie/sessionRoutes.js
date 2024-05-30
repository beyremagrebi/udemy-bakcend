const express = require("express");
const router = express.Router();

const {
  generateTimeTableManually,
  updateSession,
  deleteSession,
} = require("../../controllers/emploie/sessionController");

router.post("/addSession", generateTimeTableManually);
router.put("/updateSession", updateSession);
router.delete("/deleteSession", deleteSession);

module.exports = router;
