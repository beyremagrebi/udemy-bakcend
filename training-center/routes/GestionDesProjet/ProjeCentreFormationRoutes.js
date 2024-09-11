const rm = new (require("../../../utils/RouteManager"))()

const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
const {
  createProject,
  getProjects,
  getTasksByProjectID,
  deleteProject,
  getProject,
  updateProject,
  getProjectsPagination,
  getTasksByProjectPaginationID,
} = require("../../../training-center/controllers/GestionDesProjet/ProjetController")

rm.post("/create-project-centre-formation", createProject)
rm.get("/get-projects-centre-formation/:scholarityConfigId", getProjects)
rm.get("/get-projects-centre-formation-pagination/:scholarityConfigId",paginationMiddleware, getProjectsPagination)
rm.get("/get-tache-ByProjet-centre-formation/:projectID", getTasksByProjectID)
rm.get("/get-tache-ByProjet-centre-formation-pagination/:projectID",paginationMiddleware, getTasksByProjectPaginationID)
rm.delete("/delete-project-centre-formation/:id", deleteProject)
rm.get("/get-project-centre-formation/:id", getProject)
rm.put("/update-project-centre-formation/:id", updateProject)

module.exports = rm