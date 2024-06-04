var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createTache, deleteTask, getTask, updateTask, getComments, commentTask, getEmails, getAllTasksByProjectID } = require("../../../training-center/controllers/GestionDesProjet/TacheController");
const { upload } = require("../../../utils/multer");

router.post("/create-tache-center-formation/:projectId", verifyToken, upload.array("fichiers"), createTache);
router.get("/get-tachesByprojectID-center-formation/:projectId", verifyToken,getAllTasksByProjectID);
router.delete("/delete-tache-center-formation/:id", verifyToken, deleteTask);
router.get("/get-tache-center-formation/:id", verifyToken ,getTask);
router.put("/update-tache-center-formation/:id", verifyToken, upload.array("fichiers"), updateTask);
router.get("/get-comments-by-tache-center-formation/:id", getComments);
router.post("/comment-tache-center-formation/:id", commentTask);
router.get("/get-emails-center-formation/:facilityId", verifyToken, getEmails);

module.exports = router;
