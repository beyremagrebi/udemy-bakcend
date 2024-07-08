const rm = new (require("../../utils/RouteManager"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  CreateSousPeriode,
  getAllSousPeriodes,
  getOneSousPeriode,
  deleteSousPeriode,
  updateSousPeriode,
  getAllSousPeriodesPagination,
} = require("../controllers/sousPeriodeController")

rm.post("/create-sp", CreateSousPeriode)
rm.get("/all-sp/:scholarityConfigId", getAllSousPeriodes)
rm.get("/get-one-sp/:sousPeriodeId", getOneSousPeriode)
rm.patch("/update-sp/:id", updateSousPeriode)
rm.delete("/delete-sp/:id", deleteSousPeriode)
rm.get("/all-sp-pagination/:scholarityConfigId", paginationMiddleware, getAllSousPeriodesPagination); 


module.exports = rm
