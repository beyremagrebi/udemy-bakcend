var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createProject, getProjects, getTasksByProjectID, deleteProject, getProject, updateProject } = require("../../../faculty/controllers/GestionDesProjet/ProjetController");


router.post("/create-project-faculty", verifyToken, createProject);
router.get("/get-projects-faculty/:scholarityConfigId", verifyToken,getProjects);
router.get("/get-tache-ByProjet-faculty/:projectID", verifyToken ,getTasksByProjectID);
router.delete("/delete-project-faculty/:id", verifyToken, deleteProject);
router.get("/get-project-faculty/:id", verifyToken ,getProject);
router.put("/update-project-faculty/:id", verifyToken, updateProject);



module.exports = router;