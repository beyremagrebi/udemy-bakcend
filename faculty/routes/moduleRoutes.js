const rm = new (require("../../utils/RouteManager"))()

const {
  createModule,
  getAllModules,
  getOneModule,
  updateModule,
  deleteModule,
  getModulesByParcour,
} = require("../controllers/moduleController")

rm.post("/create-module", createModule)
rm.get("/get-all-modules/:scholarityConfigId", getAllModules)
rm.get("/one-module/:id", getOneModule)
rm.get("/get-all-modules-by-parcour/:parcourId", getModulesByParcour)
rm.patch("/update-module/:id", updateModule)
rm.delete("/delete-module/:id", deleteModule)

module.exports = rm
