const rm = new (require("../../../utils/RouteManager"))()

const { upload } = require("../../../middlewares/multer")

const {
  createTache,
  deleteTask,
  getTask,
  updateTask,
  updateStatutTask,
  getComments,
  commentTask,
  deleteComment,
  getEmails,
  getAllTasksByProjectID,
  getUsersAvatarsAdminEditor,
} = require("../../../faculty/controllers/GestionDesProjet/TacheController")

rm.post("/create-tache-faculty/:projectId", upload.array("fichiers"), createTache)
rm.get("/get-tachesByprojectID-faculty/:projectId", getAllTasksByProjectID)

rm.delete("/delete-tache-faculty/:id", deleteTask)
rm.get("/get-tache-faculty/:id", getTask)
rm.put("/update-tache-faculty/:id", upload.array("fichiers"), updateTask)
rm.put("/update-statut-tache-faculty/:id", updateStatutTask)
rm.get("/get-comments-by-tache-faculty/:id", getComments)
rm.post("/comment-tache-faculty/:id", commentTask)
rm.get("/get-emails-faculty/:facilityId", getEmails)
rm.get("/get-users-admin-editor/:facilityId", getUsersAvatarsAdminEditor)
rm.put("/delete-comment-faculty",deleteComment)

module.exports = rm
