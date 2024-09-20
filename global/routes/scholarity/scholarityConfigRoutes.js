const rm = new (require("../../../utils/RouteManager"))()

const {
  getScholarity,
  deleteScholarity,
  getScholarityCenter,
  deleteScholarityCenter,
} = require("../../controllers/scholarity/scholarityConfigController")


rm.get("/get-scholarity-info", getScholarity)
rm.delete("/delete-scholarity/:scholarityConfigId", deleteScholarity)

rm.get("/get-scholarity-center", getScholarityCenter)
rm.delete("/delete-scholarity-center/:scholarityConfigId", deleteScholarityCenter)

module.exports = rm
