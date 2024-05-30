const { addSession, getAllSessions, getOneSession, updateSession, deleteSession } = require("../../controllers/planing/session/sessionController");
const verifyToken = require("../../../middlewares/guardAuth");

const router = require('express').Router();

// ------------------------------------------------------------------------------------------------------------------------- POST /add-session/:planId
router.post("/add-session/:planId",verifyToken, addSession);

// ------------------------------------------------------------------------------------------------------------------------- GET /get-all-sessions/:planId
router.get("/get-all-sessions/:planId",verifyToken, getAllSessions);

// ------------------------------------------------------------------------------------------------------------------------- GET /get-session/:sessionId
router.get("/get-session/:sessionId",verifyToken, getOneSession);

// ------------------------------------------------------------------------------------------------------------------------- PATCH /update-session/:sessionId
router.patch("/update-session/:sessionId",verifyToken,updateSession);

// ------------------------------------------------------------------------------------------------------------------------- DELETE /delete-session/:sessionId
router.delete("/delete-session/:sessionId",verifyToken,deleteSession);

module.exports = router;
