const rm = new (require("../../utils/RouteManager"))()
const {
  addPeriod,
  getAllPeriods,
  getAllPeriodsByLevel,
  getOnePeriod,
  updatePeriod,
  updatePeriodLevel,
  deletePeriod,
} = require("../controllers/resource-management/period/index")

rm.post("/add-period", addPeriod)
rm.get("/get-all-periods/:facilityId", getAllPeriods)
rm.get("/one-periode/:code", getOnePeriod)
rm.get("/all-periods-by-level/:levelCode", getAllPeriodsByLevel)
rm.patch("/update-period/:code", updatePeriod)
rm.patch("/update-period-level/:code", updatePeriodLevel)
rm.delete("/delete-period/:code", deletePeriod)

module.exports = rm
