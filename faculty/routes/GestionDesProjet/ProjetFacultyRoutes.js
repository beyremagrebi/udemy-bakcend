const rm = new (require("../../../utils/RouteManager"))()

const {
  createProject,
  getProjects,
  getTasksByProjectID,
  deleteProject,
  getProject,
  updateProject,
} = require("../../../faculty/controllers/GestionDesProjet/ProjetController")

rm.post("/create-project-faculty", createProject)
rm.get("/get-projects-faculty/:scholarityConfigId", getProjects)
rm.get("/get-tache-ByProjet-faculty/:projectID", getTasksByProjectID)
rm.delete("/delete-project-faculty/:id", deleteProject)
rm.get("/get-project-faculty/:id", getProject)
rm.put("/update-project-faculty/:id", updateProject)

module.exports = rm