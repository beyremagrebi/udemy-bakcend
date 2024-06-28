const rm = new (require("../../utils/RouteManager"))()

const {
  addPeriode,
  deletePeriod,
  getAllPeriodes,
  getOnePeriode,
  updatePeriod,
} = require("../controllers/periodController")

rm.post("/create-periode", addPeriode)
rm.get("/all-periodes/:scholarityConfigId", getAllPeriodes)
rm.get("/one-periode/:id", getOnePeriode)
rm.patch("/update-periode/:id", updatePeriod)
rm.delete("/delete-periode/:id", deletePeriod)

module.exports = rm