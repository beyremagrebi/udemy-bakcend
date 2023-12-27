const verifyToken = require('../middlewares/guardAuth');
const route = require('express').Router();
const { addPeriod, getAllPeriods, getAllPeriodsByLevel, getOnePeriod, updatePeriod, updatePeriodLevel, deletePeriod } = require("../controllers/resource-management/period/index");

route.post("/add-period", verifyToken, addPeriod);
route.get("/get-all-periods/:facilityId", verifyToken, getAllPeriods);
route.get("/one-periode/:code", verifyToken, getOnePeriod);
route.get("/all-periods-by-level/:levelCode", getAllPeriodsByLevel);
route.patch("/update-period/:code", updatePeriod);
route.patch("/update-period-level/:code", updatePeriodLevel);
route.delete("/delete-period/:code", deletePeriod);

module.exports = route;
