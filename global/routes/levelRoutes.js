const rm = new (require("../../utils/RouteManager"))()

const {
  getAllLevels,
  updateLevelById,
  deleteLevelById,
  getOneLevel,
  getLevelsWithPagination,
  getSpecialitiesLevels,
  checkLevelReferences,
  deleteLevelReferences,
  updateLevelSpeciality,
} = require("../controllers/resource-management/level/index")

const { addLevel } = require("../controllers/resource-management/level/addLevel")
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

rm.post("/add-level", addLevel)
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
rm.get("/get-facility-levels/:facilityId", getAllLevels)

// -------------------------------------------------------------------------------
rm.get("/get-levels-with-pagination/:facilityId", getLevelsWithPagination)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-level/:levelId
rm.get("/get-level/:code", getOneLevel)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
rm.patch("/update-level/:code", updateLevelById)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
rm.delete("/delete-level/:code", deleteLevelById)

rm.get("/get-speciality-levels/:speciality", getSpecialitiesLevels)

rm.post("/check-level-references/:code", checkLevelReferences)

rm.patch("/delete-level-references/:code", deleteLevelReferences)

rm.patch("/update-level-speciality/:code", updateLevelSpeciality)

module.exports = rm
