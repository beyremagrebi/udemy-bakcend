const rm = new (require("../../../utils/RouteManager"))()


const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
const { createProject, getProjects, getProjectsPagination, getTasksByProjectID, getTasksByProjectPaginationID, deleteProject, getProject, updateProject } = require("../../controllers/GestionDesProjet/ProjetController")

rm.post("/create-project-Lycee", createProject)
rm.get("/get-projects-Lycee/:scholarityConfigId", getProjects)
rm.get("/get-projects-Lycee-pagination/:scholarityConfigId", paginationMiddleware, getProjectsPagination)
rm.get("/get-tache-ByProjet-Lycee/:projectID", getTasksByProjectID)
rm.get("/get-tache-ByProjet-Lycee-pagination/:projectID", paginationMiddleware, getTasksByProjectPaginationID)
rm.delete("/delete-project-Lycee/:id", deleteProject)
rm.get("/get-project-Lycee/:id", getProject)
rm.put("/update-project-Lycee/:id", updateProject)


module.exports = rm