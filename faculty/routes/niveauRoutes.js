const rm = new (require("../../utils/RouteManager"))()

const {
  GenerateLevels,
  getAllLevels,
  getOneLevel,
  deleteLevel,
  getLevelByFiliere,
  updateLevelWithSousPeriodes,
} = require("../controllers/levelAndFiliereController")

rm.post("/create-level", GenerateLevels)
rm.get("/get-all-levels/:scholarityConfigId", getAllLevels)
rm.get("/get-one-level/:levelId", getOneLevel)
rm.get("/get-levels-by-filiere/:filiereId", getLevelByFiliere)
rm.patch("/update-levels-by-sp/:levelId", updateLevelWithSousPeriodes)
rm.delete("/delete-level/:id", deleteLevel)

module.exports = rm
