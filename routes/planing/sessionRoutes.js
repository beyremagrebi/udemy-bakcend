const { addSession, getAllSessions,getOneSession } = require("../../controllers/planing/session/sessionController");

const router = require('express').Router();

router.post("/add-session/:planId", addSession);
router.get("/get-all-sessions/:planId", getAllSessions);
router.get("/get-session/:sessionId", getOneSession);

module.exports = router;
