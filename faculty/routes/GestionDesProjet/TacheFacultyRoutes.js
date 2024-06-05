var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createTache, deleteTask, getTask, updateTask, getComments, commentTask, getEmails, getAllTasksByProjectID, getUsersAvatarsAdminEditor } = require("../../../faculty/controllers/GestionDesProjet/TacheController");
const { upload } = require("../../../utils/multer");

router.post("/create-tache-faculty/:projectId", verifyToken, upload.array("fichiers"), createTache);
router.get("/get-tachesByprojectID-faculty/:projectId", verifyToken,getAllTasksByProjectID);

router.delete("/delete-tache-faculty/:id", verifyToken, deleteTask);
router.get("/get-tache-faculty/:id", verifyToken ,getTask);
router.put("/update-tache-faculty/:id", verifyToken, upload.array("fichiers"), updateTask);
router.get("/get-comments-by-tache-faculty/:id", getComments);
router.post("/comment-tache-faculty/:id", commentTask);
router.get("/get-emails-faculty/:facilityId", verifyToken, getEmails);
router.get("/get-users-admin-editor/:facilityId", verifyToken, getUsersAvatarsAdminEditor);

module.exports = router;
