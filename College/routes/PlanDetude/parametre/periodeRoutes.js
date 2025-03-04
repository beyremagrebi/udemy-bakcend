const paginationMiddleware = require("../../../../middlewares/paginationMiddleware");
const { addPeriode, getAllPeriodes, getOnePeriode, updatePeriode, deletePeriode, getAllPeriodesPagination } = require("../../../controllers/PlansDetude/parametre/periodeController")

const rm = new (require("../../../../utils/RouteManager"))()

rm.post("/create-periode", addPeriode);
rm.get("/all-periodes/:scholarityConfigId", getAllPeriodes)
rm.get("/one-periode/:id", getOnePeriode)
rm.patch("/update-periode/:id", updatePeriode)
rm.delete("/delete-periode/:id", deletePeriode)
rm.get("/all-periodes-pagination/:scholarityConfigId", paginationMiddleware, getAllPeriodesPagination);

module.exports = rm;