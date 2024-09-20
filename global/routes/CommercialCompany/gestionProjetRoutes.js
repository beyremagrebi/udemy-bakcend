const rm = new (require("../../../utils/RouteManager"))()

const {
  createProject,
  getProjects,
  deleteProject,
  getProject,
  updateProject,
  getTasksByProjectID,
} = require("../../controllers/CommercialCompany/gestionProjet")

rm.post("/create-project", createProject)
rm.get("/get-projects", getProjects)
rm.get("/get-tache-ByProjet/:projectID", getTasksByProjectID)
rm.delete("/delete-project/:id", deleteProject)
rm.get("/get-project/:id", getProject)
rm.put("/update-project/:id", updateProject)

module.exports = rm