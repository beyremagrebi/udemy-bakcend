const { addSession } = require("../../controllers/planing/session/sessionController");

const router = require('express').Router();

router.post("/add-session/:planId", addSession);

module.exports = router;
