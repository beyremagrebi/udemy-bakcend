const {affectSessionsAutomaticallyLycee} = require("typescript-logics/lycee/controllers/timetable/timetable.controller.js")
const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/get-by-class",getByClass)
rm.post("/affect-sessions-automatically",affectSessionsAutomaticallyLycee)


module.exports = rm
