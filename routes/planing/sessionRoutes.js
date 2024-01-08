const { addSession, getAllSessions } = require("../../controllers/planing/session/sessionController");

const router = require('express').Router();

router.post("/add-session/:planId", addSession);
router.get("/get-all-sessions/:planId", getAllSessions);

module.exports = router;
