const {getByIdlycee, getByFacilitylycee, createTimetableConfiglycee, updateTimetableConfiglycee, deleteTimetableConfiglycee, deleteAllTimetableConfigslycee, timeRangeLycee} = require("typescript-logics/lycee/controllers/timetable/TimetableConfig.controller.js")
const RouteManager = require("../../../utils/RouteManager")
const {getMainPlanningByConfigIdLycee, getEmploiByMainPlannigLycee,voteMainPlaningLycee} = require("typescript-logics/lycee/controllers/timetable/session.controller.js")
const paginationMiddleware = require("../../../middlewares/paginationMiddleware")


const rm = new RouteManager()

// rm.get("/all",)
rm.get("/by-id", getByIdlycee)
rm.get("/by-facility/:facilityId", getByFacilitylycee)
rm.post("/", createTimetableConfiglycee)
rm.put("/", updateTimetableConfiglycee)
rm.delete("/delete/:id", deleteTimetableConfiglycee)
rm.delete("/all/:scholarityConfigId", deleteAllTimetableConfigslycee)
rm.get("/get-MainPlannig-ConfigId/:configId",paginationMiddleware, getMainPlanningByConfigIdLycee)
rm.get("/get-EmploiDetemps/:PlannigId",getEmploiByMainPlannigLycee)
rm.post("/voteMainPlaning",voteMainPlaningLycee)
rm.get("/get-time-range/:id",timeRangeLycee)



module.exports = rm
