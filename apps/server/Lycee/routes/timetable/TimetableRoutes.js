const {affectSessionsAutomaticallyLycee} = require("typescript-logics/lycee/controllers/timetable/timetable.controller.js")
const {getMainPlanningByConfigIdD} = require("typescript-logics/lycee/controllers/timetable/session.controller.js")
const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/get-by-class",getByClass)
rm.post("/affect-sessions-automatically",affectSessionsAutomaticallyLycee)
rm.get("/get-MainPlannig-ConfigId/:configId",getMainPlanningByConfigIdD)
module.exports = rm
