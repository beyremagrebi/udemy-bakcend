const {createTimetableConfig,deleteAllTimetableConfigs,deleteTimetableConfig,getByFacility,getById,updateTimetableConfig} = require("typescript-logics/lycee/controllers/timetable/TimetableConfig.controller.js")
const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/all",)
rm.get("/by-id", getById)
rm.get("/by-facility/:facilityId", getByFacility)
rm.post("/", createTimetableConfig)
rm.put("/", updateTimetableConfig)
rm.delete("/delete/:id", deleteTimetableConfig)
rm.delete("/all/:scholarityConfigId", deleteAllTimetableConfigs)
module.exports = rm
