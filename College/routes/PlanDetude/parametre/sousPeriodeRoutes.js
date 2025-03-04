
const rm = new (require("../../../../utils/RouteManager"))()
const paginationMiddleware = require("../../../../middlewares/paginationMiddleware");
const { addSousPeriode, getAllSousPeriodes, getOneSousPeriode, updateSousPeriode, deleteSousPeriode, getAllSousPeriodesPagination } = require("../../../controllers/PlansDetude/parametre/sousPeriodeController");

rm.post("/create-sous-periode", addSousPeriode);
rm.get("/all-sp/:scholarityConfigId", getAllSousPeriodes)
rm.get("/get-one-sp/:sousPeriodeId", getOneSousPeriode)
rm.patch("/update-sp/:id", updateSousPeriode)
rm.delete("/delete-sp/:id", deleteSousPeriode)
rm.get("/all-sp-pagination/:scholarityConfigId", paginationMiddleware, getAllSousPeriodesPagination);

module.exports = rm;