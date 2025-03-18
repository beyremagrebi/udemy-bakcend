const rm = new (require("../../../utils/RouteManager"))()

const { upload } = require("../../../middlewares/multer")

const {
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
  createTache,
} = require("../../controllers/GestionDesProjet/TacheController")

rm.post("/create-tache-Lycee/:projectId", upload.array("fichiers"), createTache)
rm.get("/get-tachesByprojectID-Lycee/:projectId", getAllTasksByProjectID)

rm.delete("/delete-tache-Lycee/:id", deleteTask)
rm.get("/get-tache-Lycee/:id", getTask)
rm.put("/update-tache-Lycee/:id", upload.array("fichiers"), updateTask)
rm.put("/update-statut-tache-Lycee/:id", updateStatutTask)
rm.get("/get-comments-by-tache-Lycee/:id", getComments)
rm.post("/comment-tache-Lycee/:id", commentTask)
rm.get("/get-emails-Lycee/:facilityId", getEmails)
rm.get("/get-users-admin-editor/:facilityId", getUsersAvatarsAdminEditor)
rm.put("/delete-comment-Lycee",deleteComment)

module.exports = rm
