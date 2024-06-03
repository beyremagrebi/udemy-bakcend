var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createTache, getTasks, deleteTask, getTask, updateTask, getComments, commentTask, getEmails, getAllTasksByProjectID } = require("../../controllers/CommercialCompany/TacheController");
const { upload } = require("../../../utils/multer");

router.post("/create-tache/:projectId", verifyToken, upload.array("fichiers"), createTache);
router.get("/get-taches/:facilityId", verifyToken,getTasks);
router.get("/get-tachesByprojectID/:projectId", verifyToken,getAllTasksByProjectID);

router.delete("/delete-tache/:id", verifyToken, deleteTask);
router.get("/get-tache/:id", verifyToken ,getTask);
router.put("/update-tache/:id", verifyToken, upload.array("fichiers"), updateTask);
router.get("/get-comments-by-tache/:id", getComments);
router.post("/comment-tache/:id", commentTask);
router.get("/get-emails/:facilityId", verifyToken, getEmails);
module.exports = router;
