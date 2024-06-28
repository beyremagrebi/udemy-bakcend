const rm = new (require("../../utils/RouteManager"))()
const {
  createSalle,
  getAllSalle,
  getOneSalle,
  updateSalle,
  deleteSalle,
  getSallesBySubjectType,
} = require("../controllers/salleController")

rm.post("/create-salle", createSalle)
rm.get("/all-salles/:scholarityConfigId", getAllSalle)
rm.get("/get-one-salle/:type-salleId", getOneSalle)
rm.put("/update-salle/:id", updateSalle)
rm.delete("/delete-salle/:id", deleteSalle)
rm.get("/salles-by-subject-type/:subjectTypeId", getSallesBySubjectType)

module.exports = rm
