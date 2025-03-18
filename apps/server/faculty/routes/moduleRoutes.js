const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createModule,
  getAllModules,
  getOneModule,
  updateModule,
  deleteModule,
  getModulesByParcour,
  getAllModulesPagination,
} = require("../controllers/moduleController.js")

rm.post("/create-module", createModule)
rm.get("/get-all-modules/:scholarityConfigId", getAllModules)
rm.get("/one-module/:id", getOneModule)
rm.get("/get-all-modules-by-parcour/:parcourId", getModulesByParcour)
rm.patch("/update-module/:id", updateModule)
rm.delete("/delete-module/:id", deleteModule)
rm.get("/all-modules-pagination/:scholarityConfigId", paginationMiddleware, getAllModulesPagination); // Route with pagination

module.exports = rm
