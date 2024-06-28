const rm = new (require("../../utils/RouteManager"))()

const { filtredData, getAllData } = require("../controllers/resource-management/plan/getRequest")

rm.get("/global-plain/:facilityId", getAllData)
rm.get("/filtred-plain/:levelCode", filtredData)

module.exports = rm
