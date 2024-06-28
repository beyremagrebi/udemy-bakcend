const rm = new (require("../../utils/RouteManager"))()

const {
  CreateSousPeriode,
  getAllSousPeriodes,
  getOneSousPeriode,
  deleteSousPeriode,
  updateSousPeriode,
} = require("../controllers/sousPeriodeController")

rm.post("/create-sp", CreateSousPeriode)
rm.get("/all-sp/:scholarityConfigId", getAllSousPeriodes)
rm.get("/get-one-sp/:sousPeriodeId", getOneSousPeriode)
rm.patch("/update-sp/:id", updateSousPeriode)
rm.delete("/delete-sp/:id", deleteSousPeriode)

module.exports = rm
