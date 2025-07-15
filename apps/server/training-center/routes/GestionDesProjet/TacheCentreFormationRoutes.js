const rm = new (require("../../../utils/RouteManager"))()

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
} = require("../../controllers/GestionDesProjet/TacheController")
const { upload } = require("../../../middlewares/multer")
const { uploadPreEnterprise } = require("../../../middlewares/storage-limit")

rm.post("/create-tache-center-formation/:projectId",  uploadPreEnterprise, upload.array("fichiers"), createTache)
rm.get("/get-tachesByprojectID-center-formation/:projectId", getAllTasksByProjectID)
rm.delete("/delete-tache-center-formation/:id", deleteTask)
rm.get("/get-tache-center-formation/:id", getTask)
rm.put("/update-tache-center-formation/:id",  uploadPreEnterprise, upload.array("fichiers"), updateTask)
rm.put("/update-statut-tache-center-formation/:id", updateStatutTask)

rm.get("/get-comments-by-tache-center-formation/:id", getComments)
rm.post("/comment-tache-center-formation/:id", commentTask)
rm.get("/get-emails-center-formation/:facilityId", getEmails)
rm.put("/delete-comment-center-formation", deleteComment)
module.exports = rm
