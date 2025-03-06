const rm = new (require("../../../utils/RouteManager"))()

const {
  createProject,
  getProjects,
  getTasksByProjectID,
  deleteProject,
  getProject,
  updateProject,
  getProjectsPagination,
  getTasksByProjectPaginationID,
} = require("../../../College/controllers/GestionDesProjet/ProjetController")
const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
rm.post("/create-project-college", createProject)
rm.get("/get-projects-college/:scholarityConfigId", getProjects)
rm.get("/get-projects-college-pagination/:scholarityConfigId", paginationMiddleware, getProjectsPagination)
rm.get("/get-tache-ByProjet-college/:projectID", getTasksByProjectID)
rm.get("/get-tache-ByProjet-college-pagination/:projectID", paginationMiddleware, getTasksByProjectPaginationID)
rm.delete("/delete-project-college/:id", deleteProject)
rm.get("/get-project-college/:id", getProject)
rm.put("/update-project-college/:id", updateProject)


module.exports = rm