var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createProject, getProjects, getTasksByProjectID, deleteProject, getProject, updateProject } = require("../../../training-center/controllers/GestionDesProjet/ProjetController");


router.post("/create-project-centre-formation", verifyToken, createProject);
router.get("/get-projects-centre-formation/:scholarityConfigId", verifyToken,getProjects);
router.get("/get-tache-ByProjet-centre-formation/:projectID", verifyToken ,getTasksByProjectID);
router.delete("/delete-project-centre-formation/:id", verifyToken, deleteProject);
router.get("/get-project-centre-formation/:id", verifyToken ,getProject);
router.put("/update-project-centre-formation/:id", verifyToken, updateProject);

module.exports = router;