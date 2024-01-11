const { addSession, getAllSessions, getOneSession, updateSession, deleteSession } = require("../../controllers/planing/session/sessionController");

const router = require('express').Router();

// ------------------------------------------------------------------------------------------------------------------------- POST /add-session/:planId
router.post("/add-session/:planId", addSession);

// ------------------------------------------------------------------------------------------------------------------------- GET /get-all-sessions/:planId
router.get("/get-all-sessions/:planId", getAllSessions);

// ------------------------------------------------------------------------------------------------------------------------- GET /get-session/:sessionId
router.get("/get-session/:sessionId", getOneSession);

// ------------------------------------------------------------------------------------------------------------------------- PATCH /update-session/:sessionId
router.patch("/update-session/:sessionId", updateSession);

// ------------------------------------------------------------------------------------------------------------------------- DELETE /delete-session/:sessionId
router.delete("/delete-session/:sessionId", deleteSession);

module.exports = router;
