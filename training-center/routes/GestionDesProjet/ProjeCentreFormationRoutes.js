const rm = new (require("../../../utils/RouteManager"))()

const {
  createProject,
  getProjects,
  getTasksByProjectID,
  deleteProject,
  getProject,
  updateProject,
} = require("../../../training-center/controllers/GestionDesProjet/ProjetController")

rm.post("/create-project-centre-formation", createProject)
rm.get("/get-projects-centre-formation/:scholarityConfigId", getProjects)
rm.get("/get-tache-ByProjet-centre-formation/:projectID", getTasksByProjectID)
rm.delete("/delete-project-centre-formation/:id", deleteProject)
rm.get("/get-project-centre-formation/:id", getProject)
rm.put("/update-project-centre-formation/:id", updateProject)

module.exports = rm