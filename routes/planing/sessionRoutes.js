const { addSession, getAllSessions, getOneSession, updateSession } = require("../../controllers/planing/session/sessionController");

const router = require('express').Router();

// ------------------------------------------------------------------------------------------------------------------------- POST /add-session/:planId
router.post("/add-session/:planId", addSession);

// ------------------------------------------------------------------------------------------------------------------------- POST /get-all-sessions/:planId
router.get("/get-all-sessions/:planId", getAllSessions);

// ------------------------------------------------------------------------------------------------------------------------- POST /get-session/:sessionId
router.get("/get-session/:sessionId", getOneSession);

router.patch("/update-session/:sessionId", updateSession);

module.exports = router;
