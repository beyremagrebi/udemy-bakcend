const RouteManager = require("../../../utils/RouteManager")
const {getByIdCollege, getByFacilityCollege, createTimetableConfigCollege, updateTimetableConfigCollege, deleteTimetableConfigCollege, deleteAllTimetableConfigsCollege, timeRangeCollege } = require("typescript-logics/college/controllers/timetable/timetableConfig.controller.js")
const { getEmploiByMainPlannigCollege, getMainPlanningByConfigIdCollege, voteMainPlaningCollege } = require("typescript-logics/college/controllers/timetable/session.controller.js")
const paginationMiddleware = require("../../../middlewares/paginationMiddleware")

const rm = new RouteManager()

// rm.get("/all",)
rm.get("/by-id", getByIdCollege)
rm.get("/by-facility/:facilityId", getByFacilityCollege)
rm.post("/", createTimetableConfigCollege)
rm.put("/", updateTimetableConfigCollege)
rm.delete("/delete/:id", deleteTimetableConfigCollege)
rm.delete("/all/:scholarityConfigId", deleteAllTimetableConfigsCollege)
rm.get("/get-MainPlannig-ConfigId/:configId",paginationMiddleware, getMainPlanningByConfigIdCollege)
rm.get("/get-EmploiDetemps/:PlannigId",getEmploiByMainPlannigCollege)
rm.post("/voteMainPlaning",voteMainPlaningCollege)
rm.get("/get-time-range/:id",timeRangeCollege)


module.exports = rm
