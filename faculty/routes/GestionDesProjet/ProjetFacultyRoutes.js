var express = require("express");
var router = express.Router();
const verifyToken = require('../../../middlewares/guardAuth');
const {
    createProject,
    getProjects,
    getTasksByProjectID,
    deleteProject,
    getProject,
    updateProject
} = require("../../../faculty/controllers/GestionDesProjet/ProjetController");
const {handler} = require("../../../utils/ErrorHandler");

router.post("/create-project-faculty", verifyToken, handler(createProject));
router.get("/get-projects-faculty/:scholarityConfigId", verifyToken, handler(getProjects));
router.get("/get-tache-ByProjet-faculty/:projectID", verifyToken, handler(getTasksByProjectID));
router.delete("/delete-project-faculty/:id", verifyToken, handler(deleteProject));
router.get("/get-project-faculty/:id", verifyToken, handler(getProject));
router.put("/update-project-faculty/:id", verifyToken, handler(updateProject));

module.exports = router;