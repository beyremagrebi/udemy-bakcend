const rm = new (require("../../utils/RouteManager"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const { GetPlan } = require("../controllers/getPlan")
const {
  CreateParcours,
  getAllParcours,
  getOneParcours,
  deleteParcour,
  updateParcour,
  getParcourByLevel,
  GetAllParcoursByFiltrage,
  getSousPeriodByParcours,
  getClassesByParcour,
  getAllParcoursPagination,
  GetAllParcoursByFiltragePagination,
} = require("../controllers/parcoursController")

rm.post("/create-parcours", CreateParcours)
rm.get("/all-parcours/:scholarityConfigId", getAllParcours)
rm.get("/get-one-parcours/:parcoursId", getOneParcours)
rm.get("/get-parcours-by-level/:levelId", getParcourByLevel)
rm.get("/get-sous-period-by-parcours/:parcoursId", getSousPeriodByParcours)
rm.get("/get-parcours-by-filtrage/:scholarityConfigId", GetAllParcoursByFiltrage)
rm.get("/get-plan/:scholarityConfigId", GetPlan)
rm.patch("/update-parcour/:id", updateParcour)
rm.delete("/delete-parcours/:id", deleteParcour)
rm.get("/get-classes-by-parcours/:parcoursId", getClassesByParcour)
rm.get("/all-parcours-pagination/:scholarityConfigId", paginationMiddleware, getAllParcoursPagination)
rm.get("/get-parcours-by-filtrage-pagination/:scholarityConfigId",paginationMiddleware, GetAllParcoursByFiltragePagination)

module.exports = rm
