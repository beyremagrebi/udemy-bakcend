const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const rm = new (require("../../../utils/RouteManager"))();
const { addLevel, deleteLevel, getAllLevels, getAllLevelsPagination, getOneLevel, updateLevel } = require("../../controllers/PlansDetude/levelController");

rm.post("/create-level", addLevel);
rm.get("/all-levels/:scholarityConfigId", getAllLevels);
rm.get("/all-levels-pagination/:scholarityConfigId", paginationMiddleware, getAllLevelsPagination);
rm.get("/get-one-level/:levelId", getOneLevel);
rm.put("/update-level/:id", updateLevel);
rm.delete("/delete-level/:id", deleteLevel);

module.exports = rm;
