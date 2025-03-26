const {createTimetableConfig,deleteAllTimetableConfigs,deleteTimetableConfig,getByFacility,getById,updateTimetableConfig} = require("typescript-logics/lycee/controllers/timetable/TimetableConfig.controller.js")
const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/all",)
rm.get("/by-id/:id", getById)
rm.get("/by-facility/:facilityId", getByFacility)
rm.post("/", createTimetableConfig)
rm.patch("/", updateTimetableConfig)
rm.delete("/delete/:id", deleteTimetableConfig)
rm.delete("/all", deleteAllTimetableConfigs)


module.exports = rm
