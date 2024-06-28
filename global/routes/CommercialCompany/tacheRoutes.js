const rm = new (require("../../../utils/RouteManager"))()

const { upload } = require("../../../middlewares/multer")

const {
  createTache,
  getTasks,
  deleteTask,
  getTask,
  updateTask,
  getComments,
  commentTask,
  getEmails,
  getAllTasksByProjectID,
} = require("../../controllers/CommercialCompany/TacheController")

rm.post("/create-tache/:projectId", upload.array("fichiers"), createTache)
rm.get("/get-taches/:facilityId", getTasks)
rm.get("/get-tachesByprojectID/:projectId", getAllTasksByProjectID)

rm.delete("/delete-tache/:id", deleteTask)
rm.get("/get-tache/:id", getTask)
rm.put("/update-tache/:id", upload.array("fichiers"), updateTask)
rm.get("/get-comments-by-tache/:id", getComments)
rm.post("/comment-tache/:id", commentTask)
rm.get("/get-emails/:facilityId", getEmails)

module.exports = rm
