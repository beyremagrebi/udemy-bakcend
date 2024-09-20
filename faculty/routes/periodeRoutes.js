const rm = new (require("../../utils/RouteManager"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  addPeriode,
  deletePeriod,
  getAllPeriodes,
  getOnePeriode,
  updatePeriod,
  getAllPeriodesPagination,
} = require("../controllers/periodController")

rm.post("/create-periode", addPeriode)
rm.get("/all-periodes/:scholarityConfigId", getAllPeriodes)
rm.get("/one-periode/:id", getOnePeriode)
rm.patch("/update-periode/:id", updatePeriod)
rm.delete("/delete-periode/:id", deletePeriod)
rm.get("/all-periodes-pagination/:scholarityConfigId", paginationMiddleware, getAllPeriodesPagination); 


module.exports = rm