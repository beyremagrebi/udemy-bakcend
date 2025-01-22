const rm = new (require("../../utils/RouteManager"))()
const { upload } = require("../../middlewares/multer.js");
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const { GetPlan, GetPlanByParcours,GetPlanEtudeByUser } = require("../controllers/getPlan")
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
  GetPlanByUser,
  addFileToPlanEtude,
  downloadPlanEtudeFile
} = require("../controllers/parcoursController")


rm.post("/create-parcours", CreateParcours)
rm.get("/all-parcours/:scholarityConfigId", getAllParcours)
rm.get("/get-one-parcours/:parcoursId", getOneParcours)
rm.get("/get-parcours-by-level/:levelId", getParcourByLevel)
rm.get("/get-sous-period-by-parcours/:parcoursId", getSousPeriodByParcours)
rm.get("/get-parcours-by-filtrage/:scholarityConfigId", GetAllParcoursByFiltrage)
rm.get("/get-plan/:scholarityConfigId", GetPlan)
rm.post("/get-plan-GetPlanByParcours",GetPlanByParcours)
rm.get("/get-plan-etude-by-users/:userId/:scholarityConfigId", GetPlanEtudeByUser)
rm.patch("/update-parcour/:id", updateParcour)
rm.delete("/delete-parcours/:id", deleteParcour)
rm.get("/get-classes-by-parcours/:parcoursId", getClassesByParcour)
rm.get("/all-parcours-pagination/:scholarityConfigId", paginationMiddleware, getAllParcoursPagination)
rm.get("/get-parcours-by-filtrage-pagination/:scholarityConfigId",paginationMiddleware, GetAllParcoursByFiltragePagination)
rm.get("/get-plan-by-user/:userId/:scholarityConfigId", GetPlanByUser)
rm.put("/ADD-PlanEtude-Parcour/:ParcourId",upload.single("file"),addFileToPlanEtude)
rm.get("/Dowload-PlanEtude/:ParcourId",downloadPlanEtudeFile)

module.exports = rm
