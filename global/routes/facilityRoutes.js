const {
  getAll,
  addFacility,
  getFacilities,
  deleteFacility,
  getFacility,
  updateFacility,
  addFacilities,
} = require("../controllers/facilityController")

const rm = new (require("../../utils/RouteManager"))()

rm.getWithoutAuth("/getAllFacilities", getAll)
rm.post("/addFacility", addFacility)
rm.post("/addFacilities", addFacilities)
rm.get("/getFacilities/:enterpriseId", getFacilities)
rm.get("/getOneFacility/:facilityId", getFacility)
rm.patch("/updateFacility/:facilityId", updateFacility)
rm.delete("/deleteFacility/:facilityId", deleteFacility)

module.exports = rm