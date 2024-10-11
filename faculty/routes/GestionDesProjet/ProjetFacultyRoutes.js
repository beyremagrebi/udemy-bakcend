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
} = require("../../../faculty/controllers/GestionDesProjet/ProjetController")
const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
const { generateTimetable, generateTablefromBloc } = require("../../controllers/timetable/BlocTable/generateBlocTable")

rm.post("/create-project-faculty", createProject)
rm.get("/get-projects-faculty/:scholarityConfigId", getProjects)
rm.get("/get-projects-faculty-pagination/:scholarityConfigId",paginationMiddleware, getProjectsPagination)
rm.get("/get-tache-ByProjet-faculty/:projectID", getTasksByProjectID)
rm.get("/get-tache-ByProjet-faculty-pagination/:projectID",paginationMiddleware, getTasksByProjectPaginationID)
rm.delete("/delete-project-faculty/:id", deleteProject)
rm.get("/get-project-faculty/:id", getProject)
rm.put("/update-project-faculty/:id", updateProject)
rm.get("/emploidetemps", generateTimetable)
rm.get("/emploifrombloc/:blocId",generateTablefromBloc)

module.exports = rm