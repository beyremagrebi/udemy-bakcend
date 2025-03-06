const rm = new (require("../../../utils/RouteManager"))()

const { upload } = require("../../../middlewares/multer")
const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
const { createTache, getAllTasksByProjectID, deleteTask, updateTask, updateStatutTask, getComments, commentTask, getEmails, getUsersAvatarsAdminEditor, deleteComment, getTask } = require("../../controllers/GestionDesProjet/TacheController")


rm.post("/create-tache-college/:projectId", upload.array("fichiers"), createTache)
rm.get("/get-tachesByprojectID-college/:projectId", getAllTasksByProjectID)

rm.delete("/delete-tache-college/:id", deleteTask)
rm.get("/get-tache-college/:id", getTask)
rm.put("/update-tache-college/:id", upload.array("fichiers"), updateTask)
rm.put("/update-statut-tache-college/:id", updateStatutTask)
rm.get("/get-comments-by-tache-college/:id", getComments)
rm.post("/comment-tache-college/:id", commentTask)
rm.get("/get-emails-college/:facilityId", getEmails)
rm.get("/get-users-admin-editor/:facilityId", getUsersAvatarsAdminEditor)
rm.put("/delete-comment-college",deleteComment)

module.exports = rm
