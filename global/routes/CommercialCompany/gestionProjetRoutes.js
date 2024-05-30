var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const { createProject, getProjects, deleteProject, getProject, updateProject, getTasksByProjectID} = require("../../controllers/CommercialCompany/gestionProjet");

router.post("/create-project", verifyToken, createProject);
router.get("/get-projects", verifyToken,getProjects);
router.get("/get-tache-ByProjet/:projectID", verifyToken ,getTasksByProjectID);
router.delete("/delete-project/:id", verifyToken, deleteProject);
router.get("/get-project/:id", verifyToken ,getProject);
router.put("/update-project/:id", verifyToken, updateProject);
module.exports = router;