const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  GenerateLevels,
  getAllLevels,
  getOneLevel,
  deleteLevel,
  getLevelByFiliere,
  updateLevelWithSousPeriodes,
  getAllLevelsPagination,
  getAllLevelsAndClasses,
  getAllLevelsAndClassesByPeriode,
} = require("../controllers/levelAndFiliereController.js")

rm.post("/create-level", GenerateLevels)
rm.get("/get-all-levels/:scholarityConfigId", getAllLevels)
rm.get("/get-all-levels-and-classes/:scholarityConfigId", getAllLevelsAndClasses)
rm.get("/levels-and-classes/:scholarityConfigId", getAllLevelsAndClassesByPeriode)
rm.get("/all-levels-pagination/:scholarityConfigId", paginationMiddleware, getAllLevelsPagination)
rm.get("/get-one-level/:levelId", getOneLevel)
rm.get("/get-levels-by-filiere/:filiereId", getLevelByFiliere)
rm.patch("/update-levels-by-sp/:levelId", updateLevelWithSousPeriodes)
rm.delete("/delete-level/:id", deleteLevel)

module.exports = rm
